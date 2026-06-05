// supertest route tests

process.env.NODE_ENV = 'test';

const { Client } = require('pg');
const request = require('supertest');

let app;
let db;

const TEST_DB_NAME = 'books_test';

const testBook = {
    isbn: '9780143127550',
    amazon_url: 'https://www.amazon.com/dp/0143127550',
    author: 'Yuval Noah Harari',
    language: 'English',
    pages: 464,
    publisher: 'Harper',
    title: 'Sapiens: A Brief History of Humankind',
    year: 2015
};

const updatedBook = {
    isbn: '9780143127550',
    amazon_url: 'https://www.amazon.com/dp/0143127747',
    author: 'Yuval Noah Harari',
    language: 'English',
    pages: 498,
    publisher: 'Harper Perennial',
    title: 'Sapiens Updated',
    year: 2018
};

async function ensureTestDatabaseExists() {
    const postgresClient = new Client({
        connectionString: 'postgresql:///postgres'
    });

    await postgresClient.connect();

    const dbCheck = await postgresClient.query(
        `SELECT 1 FROM pg_database WHERE datname = $1`,
        [TEST_DB_NAME]
    );

    if (dbCheck.rows.length === 0) {
        await postgresClient.query(`CREATE DATABASE ${TEST_DB_NAME}`);
    }

    await postgresClient.end();
}

async function ensureBooksTableExists() {
    const testDbClient = new Client({
        connectionString: `postgresql:///${TEST_DB_NAME}`
    });

    await testDbClient.connect();

    await testDbClient.query(`
        CREATE TABLE IF NOT EXISTS books (
            isbn TEXT PRIMARY KEY,
            amazon_url TEXT,
            author TEXT NOT NULL,
            language TEXT NOT NULL,
            pages INTEGER NOT NULL,
            publisher TEXT NOT NULL,
            title TEXT NOT NULL,
            year INTEGER NOT NULL
        )
    `);

    await testDbClient.end();
}

beforeAll(async () => {
    await ensureTestDatabaseExists();
    await ensureBooksTableExists();

    app = require('../app');
    db = require('../db');
});

beforeEach(async () => {
    await db.query('DELETE FROM books');

    await db.query(
        `INSERT INTO books
        (isbn, amazon_url, author, language, pages, publisher, title, year)
        VALUES 
        ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
            testBook.isbn,
            testBook.amazon_url,
            testBook.author,
            testBook.language,
            testBook.pages,
            testBook.publisher,
            testBook.title,
            testBook.year
        ]
    );
});

describe('GET /books', () => {
    test('gets all books', async () => {
        const resp = await request(app).get('/books');
        expect(resp.statusCode).toBe(200);
        expect(resp.body).toEqual({ books: [testBook] });
    });
});

describe('GET /books/:isbn', () => {
    test('gets one book', async () => {
        const resp = await request(app).get(`/books/${testBook.isbn}`);
        expect(resp.statusCode).toBe(200);
        expect(resp.body).toEqual({ book: testBook });
    });

    test('returns 404 for a missing book', async () => {
        const resp = await request(app).get('/books/0');

        expect(resp.statusCode).toBe(404);
        expect(resp.body.error).toEqual(
            expect.objectContaining({
                message: `There is no book with an isbn '0'`,
                status: 404
            })
        );
    });
});

describe('POST /books', () => {
    test('creates a new book', async () => {
        const newBook = {
            isbn: '9780061120084',
            amazon_url: 'https://www.amazon.com/dp/0061120081',
            author: 'Harper Lee',
            language: 'English',
            pages: 336,
            publisher: 'Harper Perennial Modern Classics',
            title: 'To Kill a Mockingbird',
            year: 2006
        };

        const resp = await request(app)
            .post('/books')
            .send(newBook);

        expect(resp.statusCode).toBe(201);
        expect(resp.body).toEqual({ book: newBook });
    });
});

describe('PUT /books/:isbn', () => {
    test('updates one book', async () => {
        const resp = await request(app)
            .put(`/books/${testBook.isbn}`)
            .send(updatedBook);

        expect(resp.statusCode).toBe(200);
        expect(resp.body).toEqual({ book: updatedBook });
    });

    test('returns 404 for updating a missing book', async () => {
        const resp = await request(app)
            .put('/books/0')
            .send({ ...updatedBook, isbn: '0' });

        expect(resp.statusCode).toBe(404);
        expect(resp.body.error).toEqual(
            expect.objectContaining({
                message: `There is no book with an isbn '0'`,
                status: 404
            })
        );
    });
});

describe('DELETE /books/:isbn', () => {
    test('deletes one book', async () => {
        const resp = await request(app).delete(`/books/${testBook.isbn}`);

        expect(resp.statusCode).toBe(200);
        expect(resp.body).toEqual({ message: 'Book deleted' });
    });

    test('returns 404 for deleting a missing book', async () => {
        const resp = await request(app).delete('/books/0');

        expect(resp.statusCode).toBe(404);
        expect(resp.body.error).toEqual(
            expect.objectContaining({
                message: `There is no book with an isbn '0'`,
                status: 404
            })
        );
    });
});

afterAll(async () => {
    await db.end();
});

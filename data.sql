CREATE TABLE books (
  isbn TEXT PRIMARY KEY,
  amazon_url TEXT,
  author TEXT,
  language TEXT, 
  pages INTEGER,
  publisher TEXT,
  title TEXT, 
  year INTEGER
);

INSERT INTO books (isbn, amazon_url, author, language, pages, publisher, title, year)
VALUES
('9780143127741', 'https://www.amazon.com/dp/0143127748', 'Yuval Noah Harari', 'English', 464, 'Harper', 'Sapiens: A Brief History of Humankind', 2015),
('9780307277671', 'https://www.amazon.com/dp/0307277674', 'Cormac McCarthy', 'English', 287, 'Vintage', 'The Road', 2006),
('9781451673319', 'https://www.amazon.com/dp/1451673310', 'Ray Bradbury', 'English', 194, 'Simon & Schuster', 'Fahrenheit 451', 1953),
('9780062316097', 'https://www.amazon.com/dp/0062316095', 'Paulo Coelho', 'English', 208, 'HarperOne', 'The Alchemist', 1988);


-- added a few books to start with to diagnose a few things.
/** Common config for bookstore. */


const DB_NAME =
    process.env.NODE_ENV === "test"
        ? "express_bookstore-test"
        : "express_bookstore";
const DB_URI =
    process.env.DATABASE_URL ||
    `postgresql://localhost/${DB_NAME}`;

module.exports = { DB_URI };



// I removed mutation, and had to change books to express-bookstore because that's what I named my database.
// You should be able to rename it back to it's original books for testing.
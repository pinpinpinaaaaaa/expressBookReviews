const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

const fetchBooks = () => Promise.resolve(books);


public_users.post("/register", (req,res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({message: "Username and password are required"});
  }
  if (!isValid(username)) {
    return res.status(409).json({message: "User already exists"});
  }
  users.push({ username, password });
  return res.status(200).json({message: "User successfully registered. Now you can login"});
});

// Get the book list available in the shop
public_users.get('/', async function (req, res) {
  const allBooks = await fetchBooks();
  return res.status(200).type('json').send(JSON.stringify(allBooks, null, 4));
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn', async function (req, res) {
  const allBooks = await fetchBooks();
  const book = allBooks[req.params.isbn];
  if (!book) {
    return res.status(404).json({message: "Book not found"});
  }
  return res.status(200).json(book);
 });
  
// Get book details based on author
public_users.get('/author/:author', async function (req, res) {
  const allBooks = await fetchBooks();
  const author = req.params.author.toLowerCase();
  const matches = Object.values(allBooks).filter(book => book.author.toLowerCase() === author);
  if (matches.length === 0) {
    return res.status(404).json({message: "No books found with this author"});
  }
  return res.status(200).json(matches);
});

// Get all books based on title
public_users.get('/title/:title', async function (req, res) {
  const allBooks = await fetchBooks();
  const title = req.params.title.toLowerCase();
  const matches = Object.values(allBooks).filter(book => book.title.toLowerCase() === title);
  if (matches.length === 0) {
    return res.status(404).json({message: "No books found with this title"});
  }
  return res.status(200).json(matches);
});

//  Get book review
public_users.get('/review/:isbn',function (req, res) {
  const book = books[req.params.isbn];
  if (!book) {
    return res.status(404).json({message: "Book not found"});
  }
  return res.status(200).json(book.reviews);
});

// Task 10: client functions using Axios with async/await
const baseUrl = "http://localhost:5000";

const getAllBooks = async () => {
  try {
    const response = await axios.get(`${baseUrl}/`);
    return response.data;
  } catch (err) {
    throw new Error(`Could not get books: ${err.message}`);
  }
};

const getBookByISBN = async (isbn) => {
  try {
    const response = await axios.get(`${baseUrl}/isbn/${encodeURIComponent(isbn)}`);
    return response.data;
  } catch (err) {
    throw new Error(`Could not get book with ISBN ${isbn}: ${err.message}`);
  }
};

const getBooksByAuthor = async (author) => {
  try {
    const response = await axios.get(`${baseUrl}/author/${encodeURIComponent(author)}`);
    return response.data;
  } catch (err) {
    throw new Error(`Could not get books by author ${author}: ${err.message}`);
  }
};

const getBooksByTitle = async (title) => {
  try {
    const response = await axios.get(`${baseUrl}/title/${encodeURIComponent(title)}`);
    return response.data;
  } catch (err) {
    throw new Error(`Could not get books with title ${title}: ${err.message}`);
  }
};

module.exports.general = public_users;
module.exports.getAllBooks = getAllBooks;
module.exports.getBookByISBN = getBookByISBN;
module.exports.getBooksByAuthor = getBooksByAuthor;
module.exports.getBooksByTitle = getBooksByTitle;

const runTask10 = async () => {
  console.log(await getAllBooks());
  console.log(await getBookByISBN("1"));
  console.log(await getBooksByAuthor("Jane Austen"));
  console.log(await getBooksByTitle("Pride and Prejudice"));
};

if (require.main === module) {
  runTask10();
}

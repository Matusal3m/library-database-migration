import mysql from "promise-mysql";
import { Transform } from "stream";
import fs from "fs";

function handleBooksRows(row) {
    const book = {
        id: crypto.randomUUID(),
        title: clearTabs(row.titulo),
        genre: clearTabs(row.categoria),
    };

    const authors = getAuthors(row.autor);
    const authorsBooksRelation = createAuthorsBooksRelation(book, authors);

    booksSql.push(createInsertBookSql(book, "books"));

    // n cobre todos os casos
    for (const author of authors) {
        if (!authorsSql.has(author.name)) {
            authorsSql.set(
                author.name,
                createInsertAuthorSql(author, "authors"),
            );
        }
    }

    for (const relation of authorsBooksRelation) {
        authorsBooksSql.push(
            createInsertAuthorsBooksSql(relation, "authors_books"),
        );
    }
}

function createInsertBookSql(book, table) {
    if (!book.id || !book.title || !table) return;
    return `INSERT INTO ${table} (id, title) VALUES (${book.id}, ${book.title});`;
}

function createInsertClassRoom(classRoom, table) {
    if (!classRoom.name || !classRoom.id || !table) return;
    return `INSERT INTO ${table} (id, name) VALUES (${classRoom.id}, ${classRoom.title});`;
}

function createInsertStudent(classRoom, table) {
    if (
        !student.id ||
        !student.classRoomId ||
        !student.name ||
        !student.enrollmentNumber ||
        !table
    )
        return;

    return `INSERT INTO ${table} (id, name, enrollment_number, class_room_id) VALUES (${student.id}, ${student.name}, ${student.enrollmentNumber}, ${student.classRoomId});`;
}

function createInsertAuthorSql(author, table) {
    if (!author.id || !author.name || !table) return;
    return `INSERT INTO ${table} (id, name) VALUES (${author.id}, ${author.name});`;
}

function createInsertAuthorsBooksSql(relation, table) {
    if (!relation.id || !relation.bookId || !relation.authorId || !table)
        return;
    return `INSERT INTO ${table} (id, bookId, authorId) VALUES (${relation.id}, ${relation.bookId}, ${relation.authorId});`;
}

function createAuthorsBooksRelation(book, authors) {
    return authors.map((author) => ({
        id: crypto.randomUUID(),
        bookId: book.id,
        authorId: author.id,
    }));
}

function getAuthors(author) {
    const regex = / e |\\|\/|,|&|  /gi;
    const splitedAuthors = author.split(regex);
    const authorsNameArr = clearAuthors(splitedAuthors);
    const authors = authorsNameArr.map(createAuthor);
    return authors;
}

function createAuthor(authorName) {
    return {
        id: crypto.randomUUID(),
        name: authorName,
    };
}

function clearAuthors(splitedAuthors) {
    return splitedAuthors.map((author) => author?.trim());
}

function clearTabs(str) {
    return str.replace(/\\t/gi).trim();
}

const booksTransformStream = new Transform({
    objectMode: true,
    transform(chunk, _encoding, callback) {
        handleBooksRows(chunk);
        callback();
    },
});

const con = await mysql.createConnection({
    database: "Biblioteca",
    host: "localhost",
    user: "root",
    password: "password",
});

const booksSelectResult = con.queryStream("select * from livro");

const studentsSelectResult = con.queryStream("select * from aluno");

const booksSql = [];
const authorsSql = new Map();
const authorsBooksSql = [];
const classesMap = new Map();

booksSelectResult
    .stream()
    .pipe(booksTransformStream)
    .on("finish", () => {
        fs.writeFileSync("sql/books.sql", booksSql.join("\n"));
        fs.writeFileSync(
            "sql/authors.sql",
            [...authorsSql.values()].join("\n"),
        );
        fs.writeFileSync("sql/authors_books.sql", authorsBooksSql.join("\n"));
        console.log("all sql files writen");
    });

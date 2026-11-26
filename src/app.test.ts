import request from "supertest";
import { afterEach, describe, expect, test, vi } from "vitest";

import { app } from "./app";
import { BookModel } from "./models/Book";

const dune = {
  id: "1",
  title: "Dune",
  author: "Frank Herbert",
  status: "reading",
  rating: null,
  notes: "",
};

describe("Books API", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("GET /api/books answers 200 with the books", async () => {
    // The stub decides what the "database" answers. `as never`: the real method
    // returns a Mongoose query, the stub returns plain data.
    vi.spyOn(BookModel, "find").mockResolvedValue([dune] as never);

    const response = await request(app).get("/api/books");

    expect(response.status).toBe(200);
    expect(response.body).toEqual([dune]);
  });

  test("GET /api/books/:id answers 200 with one book that was requested", async () => {
    vi.spyOn(BookModel, "findById").mockResolvedValue(dune as never);

    const response = await request(app).get("/api/books/1");

    expect(response.status).toBe(200);
    expect(response.body).toEqual(dune);
  });

  test("GET /api/books/missing answers 404 for a non existing book", async () => {
    vi.spyOn(BookModel, "findById").mockResolvedValue(null as never);

    const response = await request(app).get("/api/books/missing");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: "Book not found" });
  });

  test("POST /api/books answers 201 with the created book", async () => {
    const createSpy = vi.spyOn(BookModel, "create").mockResolvedValue(dune as never);

    const newBook = { title: "Dune", author: "Frank Herbert" };
    const response = await request(app).post("/api/books").send(newBook);

    expect(response.status).toBe(201);
    expect(response.body).toEqual(dune);
    expect(createSpy).toHaveBeenCalledWith(newBook);
  });
});

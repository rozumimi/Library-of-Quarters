-- =========================================
-- Migration: Initial schema
-- =========================================

-- Table: bookCategory
CREATE TABLE bookCategory (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) UNIQUE NOT NULL
);

-- Table: cartCategory
CREATE TABLE cartCategory (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL
);

-- Table: Member
CREATE TABLE "Member" (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(200) NOT NULL
);

-- Table: Person
CREATE TABLE "Person" (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    avatar VARCHAR(255),
    password VARCHAR(255) DEFAULT ''
);

-- Table: Room
CREATE TABLE "Room" (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) UNIQUE,
    capacity INT,
    location VARCHAR(255),
    "isAvailable" BOOLEAN,
    description TEXT
);

-- Table: Tag
CREATE TABLE "Tag" (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) UNIQUE NOT NULL
);

-- Table: Event
CREATE TABLE "Event" (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    date TIMESTAMP NOT NULL,
    location VARCHAR(100),
    tagId INT,
    CONSTRAINT fk_event_tag FOREIGN KEY (tagId) REFERENCES "Tag"(id) ON UPDATE NO ACTION
);

-- Table: Book
CREATE TABLE "Book" (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255) NOT NULL,
    available BOOLEAN DEFAULT TRUE,
    times_borrowed INT,
    synopsis TEXT,
    isbn VARCHAR(255) UNIQUE,
    category VARCHAR(255),
    cover TEXT,
    publisher VARCHAR(255),
    publication_year INT,
    description TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    CONSTRAINT fk_book_category FOREIGN KEY (category) REFERENCES bookCategory(name)
);

-- Table: Cart
CREATE TABLE "Cart" (
    id SERIAL PRIMARY KEY,
    "memberId" INT UNIQUE NOT NULL,
    "createdAt" TIMESTAMP DEFAULT NOW(),
    CONSTRAINT fk_cart_member FOREIGN KEY ("memberId") REFERENCES "Member"(id)
);

-- Table: CartItem
CREATE TABLE "CartItem" (
    id SERIAL PRIMARY KEY,
    "cartId" INT NOT NULL,
    "categoryId" INT NOT NULL,
    "itemId" INT NOT NULL,
    quantity INT NOT NULL,
    notes TEXT DEFAULT '',
    CONSTRAINT fk_cartitem_cart FOREIGN KEY ("cartId") REFERENCES "Cart"(id) ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_cartitem_category FOREIGN KEY ("categoryId") REFERENCES cartCategory(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_cartitem_book FOREIGN KEY ("itemId") REFERENCES "Book"(id),
    CONSTRAINT fk_cartitem_event FOREIGN KEY ("itemId") REFERENCES "Event"(id),
    CONSTRAINT fk_cartitem_room FOREIGN KEY ("itemId") REFERENCES "Room"(id)
);

-- Table: Reservation
CREATE TABLE "Reservation" (
    id SERIAL PRIMARY KEY,
    date TIMESTAMP NOT NULL,
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NOT NULL,
    purpose TEXT,
    status VARCHAR(50) DEFAULT 'confirmed',
    room_id INT NOT NULL,
    user_id INT NOT NULL,
    CONSTRAINT fk_reservation_room FOREIGN KEY (room_id) REFERENCES "Room"(id),
    CONSTRAINT fk_reservation_user FOREIGN KEY (user_id) REFERENCES "Person"(id)
);

-- Table: Something
CREATE TABLE "Something" (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL
);

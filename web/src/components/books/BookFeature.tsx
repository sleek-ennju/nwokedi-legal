import Book3D from "@/components/books/Book3D";
import BookFeatureMotion from "@/components/books/BookFeatureMotion";
import { formatPrice, getBooks } from "@/lib/books/catalog";
import type { Book } from "@/lib/books/types";
import "@/app/feature.css";

/** The book the home page points to: the first on sale, else the first announced. */
export async function featuredBook(): Promise<{ book: Book; more: number } | null> {
  const books = await getBooks();
  const book = books.find((b) => b.status === "published") ?? books[0];
  return book ? { book, more: books.length - 1 } : null;
}

/**
 * "From the principal's desk": the home page's way into the bookstore.
 * Sits in the same warm room as The Call above it. As it scrolls in, the book
 * turns from its spine to face the reader, and a wax seal offers the free sample.
 * Links are plain <a>: the home page boots its WebGL worker once per document.
 */
export default async function BookFeature() {
  const f = await featuredBook();
  if (!f) return null;
  const { book, more } = f;
  const href = `/books/${book.slug}`;
  const onSale = book.status === "published";
  const sampleHref = book.sample.length ? `${href}?sample=1` : href;

  return (
    <section className="feature" data-cover aria-labelledby="feature-title">
      <BookFeatureMotion />
      <div className="feature__inner">
        <div className="feature__stage">
          <span className="feature__spot" aria-hidden />
          <a className="feature__book" href={href} aria-label={`${book.title}: see the book`} tabIndex={-1}>
            <Book3D book={book} width={260} className="feature__3d" />
          </a>
          <span className="feature__plinth" aria-hidden />
          {book.sample.length > 0 && (
            <a className="seal" href={sampleHref} aria-label="Read a free sample">
              <svg viewBox="0 0 120 120" aria-hidden>
                <defs>
                  <path id="seal-ring" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
                </defs>
                <text>
                  <textPath href="#seal-ring" startOffset="0" textLength="272" lengthAdjust="spacing">
                    FREE SAMPLE · READ THE OPENING PAGES ·
                  </textPath>
                </text>
              </svg>
              <span className="seal__wax">
                <span className="seal__emblem" />
              </span>
            </a>
          )}
        </div>

        <div className="feature__copy">
          <p className="eyebrow">
            From the principal&rsquo;s desk · {onSale ? "Now available" : "Coming soon"}
          </p>
          <h2 className="feature__title" id="feature-title">
            Her counsel, <em className="lit">in your hands.</em>
          </h2>
          <p className="feature__book-title">
            <a href={href}>{book.title}</a>
          </p>
          <p className="feature__hook">{book.hook}</p>
          <ul className="feature__facts">
            <li>{book.pages} pages</li>
            <li>{book.format}</li>
            <li>{onSale ? "Instant download" : "Coming soon"}</li>
          </ul>
          <div className="feature__actions">
            <a className="button" href={sampleHref}>
              <span className="seal-dot" />
              {book.sample.length ? "Read a free sample" : "See the book"}
            </a>
            <a className="feature__buy" href={href}>
              {onSale ? (
                <>
                  Get the book <span className="feature__price">{formatPrice(book.price.NGN, "NGN")}</span>
                </>
              ) : (
                "See the book"
              )}
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
                <path d="M3 8h9M8.5 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </div>
          {more > 0 && (
            // eslint-disable-next-line @next/next/no-html-link-for-pages -- full page load: the home page's WebGL worker boots once per document
            <a className="textlink feature__all" href="/books">
              All books ({more + 1})
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

/** A quiet "new book" line in the hero, for people who never scroll that far. */
export async function HeroBookLink() {
  const f = await featuredBook();
  if (!f) return null;
  const { book } = f;
  return (
    <a className="hero__book" href={`/books/${book.slug}`}>
      <span className="hero__book-tag">{book.status === "published" ? "New book" : "Coming soon"}</span>
      <span className="hero__book-title">{book.title}</span>
      <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden>
        <path d="M3 8h9M8.5 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </a>
  );
}

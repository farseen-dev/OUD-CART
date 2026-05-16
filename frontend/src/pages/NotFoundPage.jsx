import { Link } from "react-router";

export function NotFoundPage() {
  return (
    <section className="page-shell py-20">
      <div className="text-center">
        <p className="eyebrow">404</p>
        <h1 className="section-title">This path disappeared into the smoke.</h1>
        <Link to="/" className="gold-button mt-8">
          Return Home
        </Link>
      </div>
    </section>
  );
}

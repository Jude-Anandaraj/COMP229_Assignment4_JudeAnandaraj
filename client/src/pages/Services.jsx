import { useEffect } from "react";
import { Link } from "react-router-dom";
import { services } from "../data/siteContent.js";

/*
 * Services page: a grid of the services I offer, each with an image
 * and a short summary, then a link to the contact form.
 */
export default function Services() {
  // Set the browser tab title for this page.
  useEffect(() => {
    document.title = "Services | Jude Anandaraj";
  }, []);

  return (
    <div className="page">
      <header className="page-intro">
        <p className="kicker">Services</p>
        <h1>What I can take on</h1>
        <p className="lede">Programming, web, games, and 3D assets.</p>
      </header>
      <div className="service-grid">
        {services.map((service, index) => (
          <article className="service-card" key={service.id}>
            {/* The first two images are at the top of the page. The others load when the user scrolls down.
                The first image is the biggest thing on screen, so the browser loads it first. */}
            <img
              src={service.image}
              alt={service.imageAlt}
              loading={index < 2 ? "eager" : "lazy"}
              fetchPriority={index === 0 ? "high" : "auto"}
              decoding="async"
            />
            <h2>{service.title}</h2>
            <p>{service.summary}</p>
          </article>
        ))}
      </div>
      <p className="services-note">
        To reach me, use the <Link to="/contact">contact form</Link>.
      </p>
    </div>
  );
}

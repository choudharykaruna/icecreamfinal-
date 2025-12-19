"use client";
import React, { useEffect, useRef, useState } from "react";
import "./Home.css";
import Footer from "../components/Footer";
import {
  FaShoppingBag,
  FaPhoneAlt,
  FaEnvelope,
  FaFacebookF,
  FaInstagram,
  FaTwitter,
} from "react-icons/fa";
import { Bebas_Neue } from "next/font/google";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import Link from "next/link";

gsap.registerPlugin(ScrollTrigger);

const bebas = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
});

export default function Home() {
  const centreImageRef = useRef(null);
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [status, setStatus] = useState({ type: "", message: "" });

  const handleContactSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/contact-us/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(contactForm),
      });

      const data = await response.json();

      if (response.ok) {
        setStatus({ type: "success", message: "Message sent successfully!" });
        setContactForm({ name: "", email: "", message: "" });
      } else {
        setStatus({
          type: "error",
          message: data.message || "Something went wrong.",
        });
      }
    } catch (error) {
      setStatus({
        type: "error",
        message: "Server error. Please try again later.",
      });
    }
  };

  useEffect(() => {
    const isDesktop = window.innerWidth >= 768;
    if (!isDesktop) return;

    const image = centreImageRef.current;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        endTrigger: ".healthy-section",
        end: "bottom bottom",
        scrub: true,
      },
    });

    // Initial setup
    gsap.set(image, {
      rotate: 30,
      top: "50%",
      left: "50%",
      xPercent: -50,
      width: "25vw",
      transformOrigin: "center center",
    });

    // --- PART 1: Animate to middle position ---
    tl.to(image, {
      top: "140%",
      width: "14vw",
      rotate: -1,
      ease: "none",
    });

    // --- PART 2: HOLD position briefly ---
    tl.to(
      image,
      {
        top: "140%", // keep same top
        width: "14vw", // keep same width
        ease: "none",
        duration: 0.005, // short step to create the hold
      },
      "+=0.3"
    ); // delay before continuing (adjust "+=x" to control scroll distance)

    // --- PART 3: Continue animation after hold ---
    tl.to(image, {
      top: "240%",
      left: "25%",
      width: "14vw",
      rotate: -70,
      ease: "none",
    });

    return () => {
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    };
  }, []);

  return (
    <main className="container-fluid px-0">
      {/* Hero Section */}
      <section className="hero">
        <div className="inner-hero container flex">
          <h1 className={bebas.className}>Marwad Kulfi</h1>
          <div className="hero-left-image"></div>
        </div>
        <div className="hero-centre-image" ref={centreImageRef}>
          <img src="../images/rose.avif" />
        </div>
      </section>

      {/* Product Cards */}
      <section className="bestsellers-section">
        <h2 className="bestsellers-heading">BROWSE YOUR PRODUCT</h2>
        <div className="bestsellers-grid">
          {/* Card 1 */}
          <div className="kulfi-card">
            <img
              src="/images/pink.png"
              alt="Mawa Kulfi"
              className="kulfi-img"
            />
            <p className="kulfi-name">mawa kulfi</p>
            <div className="card-footer">
              <button
                className="icon-btn"
                onClick={() => {
                  location.href = "/products";
                }}
              >
                <FaShoppingBag />
              </button>
            </div>
          </div>

          {/* Card 2 */}
          <div className="kulfi-card">
            <div className="desktop-only">
              <img
                src="/images/rose.avif"
                alt="Rose Kulfi"
                className="kulfi-img"
                style={{ width: "150px", height: "320px", objectFit: "cover" }}
              />
            </div>
            <p className="kulfi-name">Rose kulfi</p>
            <div className="card-footer">
              <span className="kulfi-price">₹80</span>
              <button
                className="icon-btn"
                onClick={() => {
                  location.href = "/products";
                }}
              >
                <FaShoppingBag />
              </button>
            </div>
          </div>

          {/* Card 3 */}
          <div className="kulfi-card">
            <img
              src="/images/pistha.png"
              alt="Pistachio Kulfi"
              className="kulfi-img"
            />
            <p className="kulfi-name">Pistachio kulfi</p>
            <div className="card-footer">
              <span className="kulfi-price">₹80</span>
              <button
                className="icon-btn"
                onClick={() => {
                  location.href = "/products";
                }}
              >
                <FaShoppingBag />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Healthy Dessert CTA */}
      <section className="healthy-section">
        <div className="healthy-wrapper">
          <div className="healthy-left">
            <img
              src="/images/milkspalsh.png"
              alt="Milk Splash"
              className="milk-splash"
            />
          </div>
          <div className="healthy-right">
            <h2>HEALTHY DESSERT</h2>
            <p>
              Kulfi is a traditional Indian frozen dessert made from slow-cooked
              milk, nuts, and natural flavors. It is rich in calcium, protein,
              and provides instant energy while keeping the body cool.
            </p>
            <button
              className="cta-btn"
              onClick={() => {
                location.href = "/products";
              }}
            >
              Shop Now
            </button>
            <img
              src="/images/kulfiplate.png"
              alt="Kulfi on plate"
              className="plate-image"
            />
          </div>
        </div>
      </section>

      {/* About Us Banner */}
      <section className="kulfi-banner my-5">
        <div className="kulfi-banner-content d-flex align-items-center text-white px-4 py-5 position-relative">
          <div className="kulfi-image-left">
            <img
              src="/images/ice2.png"
              alt="Kulfi Bowl"
              className="kulfi-bowl"
            />
          </div>
          <div className="kulfi-text text-center flex-grow-1">
            <h2 className="fw-bold">MARWAD KULFI</h2>
            <p className="small">our unique production is 100% healthy</p>
            <button
              className="kulfi-btn"
              onClick={() => {
                location.href = "/about";
              }}
            >
              learn more
            </button>
          </div>
          <img
            src="/images/milkspalsh.png"
            alt="Milk Splash"
            className="milk-splash1"
          />
        </div>
      </section>

      {/* Commitment Section */}
      <section className="kulfi-commitment-section text-center py-5">
        <div className="kulfi-sticks mb-4">
          <img
            src="/images/icestick.png"
            alt="Kulfi Sticks"
            className="img-fluid"
          />
        </div>
        <h2 className="kulfi-heading display-4 fw-bold">
          OUR COMMITMENT TO YOUR
        </h2>
        <h1 className="kulfi-heading display-3 fw-bold mb-4">
          100% SATISFACTION
        </h1>
        <p className="kulfi-description mx-auto px-3 mb-4">
          <strong>At MARWAD KULFI</strong> we are committed to deliver the
          richest, creamiest and most authentic kulfi experience by ensuring{" "}
          <strong>
            pure & natural ingredients, traditional slow-cooking process,
          </strong>{" "}
          rich & creamy texture.
        </p>
        <button
          className="kulfi-btn btn btn-warning px-4 py-2 rounded-pill fw-semibold"
          onClick={() => {
            location.href = "/products";
          }}
        >
          Shop Now
        </button>
      </section>

      {/* Contact Section */}
      <section className="contact-section py-5" id="conta">
        <div className="container">
          <div className="row align-items-start">
            <div className="col-md-5 mb-4 mb-md-0">
              <h2 className="fw-bold mb-4 text-dark">CONTACT US</h2>
              <p className="d-flex align-items-center mt-3">
                <FaPhoneAlt className="me-2 text-dark" /> 9928558602
              </p>
              <p className="d-flex align-items-center">
                <FaEnvelope className="me-2 text-dark" /> info@kulfiwala.in
              </p>
              <div className="mt-3">
                <a href="#" className="me-3 text-warning fs-4">
                  <FaFacebookF />
                </a>
                <a href="#" className="me-3 text-warning fs-4">
                  <FaInstagram />
                </a>
                <a href="#" className="text-warning fs-4">
                  <FaTwitter />
                </a>
              </div>
            </div>

            {/* Contact Form */}
            <div className="col-md-7">
              <form onSubmit={handleContactSubmit}>
                <input
                  type="text"
                  className="form-control mb-3"
                  placeholder="Your Name"
                  value={contactForm.name}
                  onChange={(e) =>
                    setContactForm({ ...contactForm, name: e.target.value })
                  }
                  required
                />
                <input
                  type="email"
                  className="form-control mb-3"
                  placeholder="Your Email"
                  value={contactForm.email}
                  onChange={(e) =>
                    setContactForm({ ...contactForm, email: e.target.value })
                  }
                  required
                />
                <textarea
                  className="form-control mb-3"
                  rows="4"
                  placeholder="Your Message"
                  value={contactForm.message}
                  onChange={(e) =>
                    setContactForm({ ...contactForm, message: e.target.value })
                  }
                  required
                ></textarea>
                <button type="submit" className="btn send-btn w-100">
                  Send
                </button>

                {status.message && (
                  <div
                    className={`alert mt-3 ${
                      status.type === "success"
                        ? "alert-success"
                        : "alert-danger"
                    }`}
                  >
                    {status.message}
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

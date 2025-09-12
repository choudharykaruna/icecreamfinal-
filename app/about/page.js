/* eslint-disable react/no-unescaped-entities */

import React from "react";
import "./About.css";

const teamMembers = [
    { name: "Bhaiya", role: "Chief Kulfi Crafter", img: "/images/bhaiya.png" },
    { name: "Didi", role: "Flavor Innovator", img: "/images/didi.png" },
    { name: "Poli", role: "Taste Tester-in-Chief", img: "/images/poli.png" },
];

const AboutUs = () => {
    return (
        <div className="about-container">
            <div className="about-content">

                <p className="tagline">
                    <h2 style={{ color: "#d61204ff" }}>About KulfiWala</h2>

                    <em>
                        “Every bite of kulfi tells a story – of tradition, joy, and the magic
                        of India's summer lanes.”
                    </em>
                </p>

                <section>
                    <h4>🧁 Who We Are</h4>
                    <p>
                        From a street cart in Old Marwad to a nation-wide kulfi revolution,
                        Kulfiwala is bringing back the joy of hand-crafted, desi-style frozen
                        delights.
                    </p>
                </section>

                <section>
                    <h4>🎯 Our Mission</h4>
                    <p>
                        To revive the lost charm of traditional Indian kulfi and deliver it to
                        every home and heart across the country.
                    </p>
                </section>

                <section>
                    <h4>🔭 Our Vision</h4>
                    <p>
                        To become India’s favorite kulfi brand—where innovation meets
                        nostalgia.
                    </p>
                </section>

                <section>
                    <h4>❤️ Our Values</h4>
                    <ul>
                        <li>🪔 Authenticity – Real ingredients, real taste</li>
                        <li>🍧 Innovation – Flavors you’ve never imagined</li>
                        <li>🌱 Sustainability – Eco-friendly, always</li>
                    </ul>
                </section>

                <section>
                    <h4>✨ Scoop-worthy Moments</h4>
                    <ul>
                        <li>🏆 Winner of “Best Indian Dessert Startup” – 2024</li>
                        <li>🍡 Crossed 1 million kulfis sold last summer</li>
                        <li>🚚 Launched ‘Kulfi on Wheels’ in 10 cities</li>
                    </ul>
                </section>

                <section>
                    <h4>🕵️ Meet the Kulfiwalas</h4>
                    <div className="team-cards">
                        {teamMembers.map((member, idx) => (
                            <div className="team-card" key={idx}>
                                <img src={member.img} alt={member.name} />
                                <h6>{member.name}</h6>
                                <p>{member.role}</p>
                            </div>
                        ))}
                    </div>
                </section>

                <section>
                    <h4>📨 Let’s Get Personal</h4>
                    <p>
                        Have a kulfi memory or flavor idea? Write to us, and we might name a
                        flavor after you 😋
                    </p>
                    <p>
                        Email: <a href="mailto:info@kulfiwala.in">info@kulfiwala.in</a>
                    </p>
                </section>

                <section>
                    <h4>📍 Follow Our Journey</h4>
                    <div className="social-links">
                        <a href="#">Instagram</a> | <a href="#">Facebook</a> |{" "}
                        <a href="#">YouTube</a>
                    </div>
                </section>

            </div>
        </div>
    );
};

export default AboutUs;

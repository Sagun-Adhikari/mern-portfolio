
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import "./App.css";

import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import AdminProjects from "./pages/AdminProjects";

const API_URL = "https://mern-portfolio-ai5s.onrender.com/api";
const ICON_BASE = "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/";

const technologyIcons = {
    React: "react/react-original.svg",
    "Node.js": "nodejs/nodejs-original.svg",
    Node: "nodejs/nodejs-original.svg",
    Express: "express/express-original.svg",
    MongoDB: "mongodb/mongodb-original.svg",
    JavaScript: "javascript/javascript-original.svg",
    HTML: "html5/html5-original.svg",
    HTML5: "html5/html5-original.svg",
    CSS: "css3/css3-original.svg",
    CSS3: "css3/css3-original.svg",
    Python: "python/python-original.svg",
    Django: "django/django-plain.svg",
    FastAPI: "fastapi/fastapi-original.svg",
    MySQL: "mysql/mysql-original.svg",
    PHP: "php/php-original.svg",
    Java: "java/java-original.svg",
    "C++": "cplusplus/cplusplus-original.svg",
    "Tailwind CSS": "tailwindcss/tailwindcss-original.svg",
    Bootstrap: "bootstrap/bootstrap-original.svg",
    Vite: "vitejs/vitejs-original.svg",
    Git: "git/git-original.svg",
    GitHub: "github/github-original.svg",
    "Socket.IO": "socketio/socketio-original.svg",
    OpenCV: "opencv/opencv-original.svg",
    TensorFlow: "tensorflow/tensorflow-original.svg",
    NumPy: "numpy/numpy-original.svg",
    Pandas: "pandas/pandas-original.svg"
};

function getVisitorId() {
    let visitorId = localStorage.getItem("portfolioVisitorId");

    if (!visitorId) {
        visitorId = "visitor-" + Date.now() + "-" +
            Math.random().toString(36).substring(2, 10);

        localStorage.setItem("portfolioVisitorId", visitorId);
    }

    return visitorId;
}

function App() {
    const location = useLocation();

    const [projects, setProjects] = useState([]);
    const [portfolioData, setPortfolioData] = useState({});
    const [activeFilter, setActiveFilter] = useState("All");
    const [selectedProject, setSelectedProject] = useState(null);
    const [galleryIndex, setGalleryIndex] = useState(0);
    const [visibleProjects, setVisibleProjects] = useState(6);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const [contactForm, setContactForm] = useState({
        name: "",
        email: "",
        subject: "",
        message: ""
    });

    const [theme, setTheme] = useState(
        localStorage.getItem("portfolioTheme") || "dark"
    );

    const isAdminRoute = location.pathname.startsWith("/admin");

    useEffect(function () {
        document.documentElement.setAttribute("data-theme", theme);
        localStorage.setItem("portfolioTheme", theme);
    }, [theme]);

    useEffect(function () {
        setMobileMenuOpen(false);
    }, [location.pathname]);

    useEffect(function () {
        if (isAdminRoute) {
            return;
        }

        fetch(API_URL + "/projects")
            .then(function (response) {
                if (!response.ok) {
                    throw new Error("Unable to load projects");
                }

                return response.json();
            })
            .then(function (data) {
                if (Array.isArray(data)) {
                    setProjects(data);
                } else if (data && Array.isArray(data.projects)) {
                    setProjects(data.projects);
                }
            })
            .catch(function (error) {
                console.error("Projects error:", error);
            });
    }, [isAdminRoute]);

    useEffect(function () {
        if (isAdminRoute) {
            return;
        }

        fetch(API_URL + "/admin/portfolio")
            .then(function (response) {
                if (!response.ok) {
                    throw new Error("Unable to load portfolio information");
                }

                return response.json();
            })
            .then(function (data) {
                if (data) {
                    setPortfolioData(data.portfolio || data);
                }
            })
            .catch(function (error) {
                console.error("Portfolio data error:", error);
            });
    }, [isAdminRoute]);

    useEffect(function () {
        if (isAdminRoute) {
            return;
        }

        fetch(API_URL + "/analytics/track", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                visitorId: getVisitorId(),
                page: location.pathname,
                referrer: document.referrer
            })
        }).catch(function (error) {
            console.error("Analytics error:", error);
        });
    }, [location.pathname, isAdminRoute]);

    useEffect(function () {
        function handleKeyDown(event) {
            if (event.key === "Escape") {
                setSelectedProject(null);
            }

            if (selectedProject && event.key === "ArrowRight") {
                nextScreenshot();
            }

            if (selectedProject && event.key === "ArrowLeft") {
                previousScreenshot();
            }
        }

        document.addEventListener("keydown", handleKeyDown);

        return function () {
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [selectedProject, galleryIndex]);

    function toggleTheme() {
        setTheme(function (currentTheme) {
            return currentTheme === "dark" ? "light" : "dark";
        });
    }

    function getValue(object, keys, fallback) {
        if (!object) {
            return fallback;
        }

        for (let i = 0; i < keys.length; i++) {
            const value = object[keys[i]];

            if (value !== undefined && value !== null && value !== "") {
                return value;
            }
        }

        return fallback;
    }

    const profile = portfolioData.profile || portfolioData;

    const displayName = getValue(
        profile,
        ["name", "fullName", "displayName"],
        "Sagun Adhikari"
    );

    const displayRole = getValue(
        profile,
        ["role", "title", "designation"],
        "Python Developer / Software Engineer"
    );

    const displayEmail = getValue(
        profile,
        ["email", "contactEmail"],
        "sagunadhikari@gmail.com"
    );

    const displayGithub = getValue(
        profile,
        ["github", "githubLink", "githubUrl"],
        "https://github.com/Sagun-Adhikari"
    );

    const displayLinkedin = getValue(
        profile,
        ["linkedin", "linkedinLink", "linkedinUrl"],
        ""
    );

    const displayImage = getValue(
        profile,
        ["profileImage", "image", "photo", "avatar"],
        ""
    );

    const displayResume = getValue(
        profile,
        ["resume", "resumeUrl", "cv"],
        ""
    );

    const defaultSkills = [
        {
            title: "Programming Languages",
            skills: ["Python", "JavaScript", "Java", "C++"]
        },
        {
            title: "Web Development",
            skills: ["HTML", "CSS", "React", "Node.js", "Express"]
        },
        {
            title: "Database & Backend",
            skills: ["MongoDB", "MySQL", "FastAPI", "REST API"]
        },
        {
            title: "Tools & Technologies",
            skills: ["Git", "GitHub", "OpenCV", "NumPy", "Pandas"]
        }
    ];

    const skills = Array.isArray(portfolioData.skills) &&
        portfolioData.skills.length > 0
        ? portfolioData.skills
        : defaultSkills;

    const technologies = [
        "Python",
        "JavaScript",
        "React",
        "Node.js",
        "Express",
        "MongoDB",
        "MySQL",
        "Git"
    ];

    function getCategory(project) {
        return getValue(project, ["category", "type"], "Web");
    }

    function getTechnologies(project) {
        const tech = getValue(
            project,
            ["technologies", "techStack", "tech"],
            []
        );

        if (Array.isArray(tech)) {
            return tech;
        }

        if (typeof tech === "string") {
            return tech.split(",").map(function (item) {
                return item.trim();
            });
        }

        return [];
    }

    function getTechnologyIcon(technology) {
        const iconPath = technologyIcons[technology];

        return iconPath ? ICON_BASE + iconPath : "";
    }

    function getProjectLink(project) {
        return getValue(
            project,
            ["liveLink", "liveUrl", "demo", "demoLink"],
            ""
        );
    }

    function getGithubLink(project) {
        return getValue(
            project,
            ["githubLink", "githubUrl", "github"],
            ""
        );
    }

    function getProjectImage(project) {
        return getValue(
            project,
            ["image", "imageUrl", "thumbnail", "coverImage"],
            ""
        );
    }

    function getProjectTitle(project) {
        return getValue(project, ["title", "name"], "Untitled Project");
    }

    function getProjectDescription(project) {
        return getValue(
            project,
            ["description", "details", "about"],
            "Project description is not available."
        );
    }

    function getProjectScreenshots(project) {
        if (!project) {
            return [];
        }

        let screenshots = getValue(
            project,
            ["screenshots", "projectScreenshots", "gallery"],
            []
        );

        if (typeof screenshots === "string") {
            screenshots = screenshots.split(/\r?\n/);
        }

        if (!Array.isArray(screenshots)) {
            screenshots = [];
        }

        const images = [];

        const coverImage = getProjectImage(project);

        if (coverImage) {
            images.push(coverImage);
        }

        screenshots.forEach(function (item) {
            let imageUrl = "";

            if (typeof item === "string") {
                imageUrl = item.trim();
            } else if (item && typeof item === "object") {
                imageUrl = getValue(item, ["url", "image", "src"], "");
            }

            if (imageUrl && !images.includes(imageUrl)) {
                images.push(imageUrl);
            }
        });

        return images;
    }

    function trackProject(project) {
        fetch(API_URL + "/analytics/track", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                visitorId: getVisitorId(),
                page: "project_view",
                referrer: getProjectTitle(project)
            })
        }).catch(function (error) {
            console.error("Project analytics error:", error);
        });
    }

    function openProject(project) {
        setSelectedProject(project);
        setGalleryIndex(0);
        trackProject(project);
    }

    function closeProject() {
        setSelectedProject(null);
        setGalleryIndex(0);
    }

    function nextScreenshot() {
        if (!selectedProject) {
            return;
        }

        const images = getProjectScreenshots(selectedProject);

        if (images.length > 1) {
            setGalleryIndex(function (current) {
                return (current + 1) % images.length;
            });
        }
    }

    function previousScreenshot() {
        if (!selectedProject) {
            return;
        }

        const images = getProjectScreenshots(selectedProject);

        if (images.length > 1) {
            setGalleryIndex(function (current) {
                return (current - 1 + images.length) % images.length;
            });
        }
    }

    function filterProjects(project) {
        if (activeFilter === "All") {
            return true;
        }

        const category = String(getCategory(project)).toLowerCase();
        const tech = getTechnologies(project).join(" ").toLowerCase();

        if (activeFilter === "Web") {
            return category.includes("web") ||
                category.includes("full stack") ||
                category.includes("full-stack");
        }

        if (activeFilter === "AI") {
            return category.includes("ai") ||
                category.includes("machine learning") ||
                category.includes("artificial intelligence") ||
                tech.includes("python") ||
                tech.includes("opencv") ||
                tech.includes("tensorflow");
        }

        if (activeFilter === "React") {
            return tech.includes("react");
        }

        return true;
    }

    const filteredProjects = projects.filter(filterProjects);
    const displayedProjects = filteredProjects.slice(0, visibleProjects);

    function changeFilter(filter) {
        setActiveFilter(filter);
        setVisibleProjects(6);
    }

    function handleContactChange(event) {
        const name = event.target.name;
        const value = event.target.value;

        setContactForm(function (current) {
            return {
                ...current,
                [name]: value
            };
        });
    }

    function handleContactSubmit(event) {
        event.preventDefault();

        const subject = encodeURIComponent(
            contactForm.subject ||
            "Portfolio contact from " + contactForm.name
        );

        const body = encodeURIComponent(
            "Name: " + contactForm.name +
            "\nEmail: " + contactForm.email +
            "\n\n" + contactForm.message
        );

        window.location.href =
            "mailto:" + displayEmail +
            "?subject=" + subject + "&body=" + body;
    }

    function closeMobileMenu() {
        setMobileMenuOpen(false);
    }

    function handleTouchStart(event) {
        event.currentTarget.dataset.touchStartX = event.touches[0].clientX;
    }

    function handleTouchEnd(event) {
        const startX = Number(event.currentTarget.dataset.touchStartX || 0);
        const endX = event.changedTouches[0].clientX;
        const difference = startX - endX;

        if (Math.abs(difference) < 45) {
            return;
        }

        if (difference > 0) {
            nextScreenshot();
        } else {
            previousScreenshot();
        }
    }

    function renderAdminThemeButton() {
        return (
            <button
                className="global-theme-toggle"
                onClick={toggleTheme}
                type="button"
                aria-label="Toggle theme"
                title="Toggle theme"
            >
                {theme === "dark" ? "☀" : "☾"}
            </button>
        );
    }

    if (location.pathname === "/admin") {
        return (
            <div className="admin-page">
                {renderAdminThemeButton()}
                <AdminLogin />
            </div>
        );
    }

    if (location.pathname === "/admin/dashboard") {
        return (
            <div className="admin-page">
                {renderAdminThemeButton()}
                <AdminDashboard />
            </div>
        );
    }

    if (location.pathname === "/admin/projects") {
        return (
            <div className="admin-page">
                {renderAdminThemeButton()}
                <AdminProjects />
            </div>
        );
    }

    const selectedImages = getProjectScreenshots(selectedProject);
    const currentGalleryImage = selectedImages[galleryIndex] || "";

    return (
        <div className="portfolio">

            {/* NAVBAR */}
            <nav className="navbar">
                <a href="#home" className="logo" onClick={closeMobileMenu}>
                    Sagun<span>.</span>
                </a>

                <div className={"nav-links " + (mobileMenuOpen ? "mobile-open" : "")}>
                    <a href="#home" onClick={closeMobileMenu}>Home</a>
                    <a href="#about" onClick={closeMobileMenu}>About</a>
                    <a href="#skills" onClick={closeMobileMenu}>Skills</a>
                    <a href="#projects" onClick={closeMobileMenu}>Projects</a>
                    <a href="#contact" onClick={closeMobileMenu}>Let's talk</a>
                </div>

                <div className="navbar-actions">
                    <button
                        className="theme-toggle"
                        onClick={toggleTheme}
                        type="button"
                        aria-label="Toggle theme"
                    >
                        {theme === "dark" ? "☀ Light" : "☾ Dark"}
                    </button>

                    <a href="/admin" className="admin-nav-button">
                        Admin
                    </a>

                    <button
                        className="mobile-menu-button"
                        type="button"
                        onClick={function () {
                            setMobileMenuOpen(!mobileMenuOpen);
                        }}
                        aria-label="Toggle navigation"
                    >
                        {mobileMenuOpen ? "✕" : "☰"}
                    </button>
                </div>
            </nav>

            {/* HERO */}
            <section className="section hero" id="home">
                <div className="hero-content">
                    <div className="intro">
                        <span className="status-dot"></span>
                        AVAILABLE FOR OPPORTUNITIES
                    </div>

                    <h1>
                        Hello, I'm <span>{displayName}</span>
                    </h1>

                    <h2>{displayRole}</h2>

                    <p className="hero-description">
                        Building practical software with Python and modern web technologies.
                    </p>

                    <div className="hero-buttons">
                        <a href="#projects" className="primary-button">
                            Explore my work ↗
                        </a>

                        <a href="#contact" className="secondary-button">
                            Get in touch
                        </a>

                        <a
                            href={displayResume || "#resume-coming-soon"}
                            target={displayResume ? "_blank" : undefined}
                            rel={displayResume ? "noreferrer" : undefined}
                            className="secondary-button"
                            onClick={function (event) {
                                if (!displayResume) {
                                    event.preventDefault();
                                    alert("CV download will be available soon.");
                                }
                            }}
                        >
                            Download CV ↓
                        </a>
                    </div>

                    <div className="hero-social">
                        {displayGithub && (
                            <a href={displayGithub} target="_blank" rel="noreferrer">
                                GitHub ↗
                            </a>
                        )}

                        {displayLinkedin && (
                            <>
                                <span className="social-divider">/</span>
                                <a href={displayLinkedin} target="_blank" rel="noreferrer">
                                    LinkedIn ↗
                                </a>
                            </>
                        )}

                        <span className="social-divider">/</span>

                        <a href={"mailto:" + displayEmail}>
                            Email ↗
                        </a>
                    </div>
                </div>

                <div className="hero-visual">
                    <div className="hero-profile-frame">
                        {displayImage ? (
                            <img src={displayImage} alt={displayName} />
                        ) : (
                            <div className="hero-avatar-placeholder">
                                {displayName.split(" ").map(function (part) {
                                    return part.charAt(0);
                                }).join("").slice(0, 2)}
                            </div>
                        )}

                        <div className="hero-profile-caption">
                            <span>DEVELOPER PROFILE</span>
                            <strong>{displayName}</strong>
                            <small>{displayRole}</small>
                        </div>
                    </div>

                    <div className="floating-tag tag-python">Python</div>
                    <div className="floating-tag tag-react">Full Stack</div>
                    <div className="floating-tag tag-mongodb">Problem Solver</div>
                </div>
            </section>

            {/* TECHNOLOGY STRIP */}
            <div className="technology-strip">
                <div className="technology-strip-label">TOOLS I WORK WITH</div>

                <div className="technology-strip-list">
                    {technologies.map(function (technology) {
                        const icon = getTechnologyIcon(technology);

                        return (
                            <span key={technology} className="technology-strip-item">
                                {icon && <img src={icon} alt="" loading="lazy" />}
                                {technology}
                            </span>
                        );
                    })}
                </div>
            </div>

            {/* ABOUT */}
            <section className="section about-section" id="about">
                <div className="section-heading">
                    <p className="section-label">01 / ABOUT ME</p>
                    <h2>A little about who I am.</h2>
                </div>

                <div className="about-content">
                    <div className="about-text">
                        <h3>
                            Building things with <span>curiosity</span> and code.
                        </h3>

                        <p>
                            I'm a software developer interested in Python,
                            full-stack development, and practical software solutions.
                            I enjoy turning ideas into working applications and
                            continuously improving my technical skills.
                        </p>

                        <div className="about-stats">
                            <div>
                                <strong>{projects.length}+</strong>
                                <span>Projects</span>
                            </div>
                            <div>
                                <strong>Python</strong>
                                <span>Main language</span>
                            </div>
                            <div>
                                <strong>∞</strong>
                                <span>Curiosity</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* SKILLS */}
            <section className="section skills-section" id="skills">
                <div className="section-heading">
                    <p className="section-label">02 / SKILLS</p>
                    <h2>Tools of my trade.</h2>
                    <p className="section-description">
                        Technologies and tools I use while learning and building projects.
                    </p>
                </div>

                <div className="skills-grid">
                    {skills.map(function (skill, index) {
                        const skillTitle = getValue(
                            skill,
                            ["title", "name", "category"],
                            "Technical Skills"
                        );

                        let skillItems = getValue(
                            skill,
                            ["skills", "technologies", "items"],
                            []
                        );

                        if (typeof skillItems === "string") {
                            skillItems = skillItems.split(",").map(function (item) {
                                return item.trim();
                            });
                        }

                        if (!Array.isArray(skillItems)) {
                            skillItems = [];
                        }

                        return (
                            <div className="skill-card" key={skill._id || skillTitle + index}>
                                <h3>{skillTitle}</h3>

                                <div className="skill-tags">
                                    {skillItems.map(function (item, itemIndex) {
                                        const skillName = typeof item === "string"
                                            ? item
                                            : getValue(item, ["name", "title"], "");

                                        return (
                                            <span key={skillName + itemIndex}>
                                                {skillName}
                                            </span>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* PROJECTS */}
            <section className="section projects-section" id="projects">
                <div className="section-heading">
                    <p className="section-label">03 / SELECTED WORK</p>
                    <h2>Things I've built.</h2>
                    <p className="section-description">
                        A selection of projects I've worked on while exploring
                        software development and new technologies.
                    </p>
                </div>

                <div className="project-filters">
                    {["All", "Web", "AI", "React"].map(function (filter) {
                        return (
                            <button
                                key={filter}
                                type="button"
                                className={activeFilter === filter ? "active" : ""}
                                onClick={function () {
                                    changeFilter(filter);
                                }}
                            >
                                {filter}
                            </button>
                        );
                    })}
                </div>

                {displayedProjects.length > 0 ? (
                    <div className="projects-grid">
                        {displayedProjects.map(function (project, index) {
                            const title = getProjectTitle(project);
                            const image = getProjectImage(project);
                            const techStack = getTechnologies(project);
                            const github = getGithubLink(project);
                            const live = getProjectLink(project);

                            return (
                                <article
                                    className="project-card"
                                    key={project._id || project.id || title + index}
                                    onClick={function () {
                                        openProject(project);
                                    }}
                                    onKeyDown={function (event) {
                                        if (event.key === "Enter") {
                                            openProject(project);
                                        }
                                    }}
                                    tabIndex="0"
                                    role="button"
                                    aria-label={"Open " + title + " project details"}
                                >
                                    <div className="project-image">
                                        {image ? (
                                            <img src={image} alt={title} loading="lazy" />
                                        ) : (
                                            <div className="project-image-placeholder">
                                                <span>{title}</span>
                                            </div>
                                        )}

                                        <span className="project-image-hint">
                                            View project ↗
                                        </span>
                                    </div>

                                    <div className="project-card-content">
                                        <div className="project-card-top">
                                            <span className="project-category">
                                                {getCategory(project)}
                                            </span>

                                            <div className="project-links">
                                                {github && (
                                                    <a
                                                        href={github}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        onClick={function (event) {
                                                            event.stopPropagation();
                                                        }}
                                                        aria-label="GitHub"
                                                    >
                                                        GitHub ↗
                                                    </a>
                                                )}

                                                {live && (
                                                    <a
                                                        href={live}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        onClick={function (event) {
                                                            event.stopPropagation();
                                                        }}
                                                        aria-label="Live demo"
                                                    >
                                                        Demo ↗
                                                    </a>
                                                )}
                                            </div>
                                        </div>

                                        <h3>{title}</h3>

                                        <p className="project-description">
                                            {getProjectDescription(project)}
                                        </p>

                                        <div className="project-technologies">
                                            {techStack.slice(0, 5).map(function (technology, techIndex) {
                                                const icon = getTechnologyIcon(technology);

                                                return (
                                                    <span
                                                        className="project-technology"
                                                        key={technology + techIndex}
                                                    >
                                                        {icon ? (
                                                            <img
                                                                src={icon}
                                                                alt=""
                                                                loading="lazy"
                                                                onError={function (event) {
                                                                    event.currentTarget.style.display = "none";
                                                                }}
                                                            />
                                                        ) : (
                                                            <span className="technology-fallback">
                                                                {technology.charAt(0)}
                                                            </span>
                                                        )}
                                                        {technology}
                                                    </span>
                                                );
                                            })}
                                        </div>

                                        <span className="project-details-button">
                                            View screenshots and details ↗
                                        </span>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                ) : (
                    <p className="empty-projects">
                        No projects found in this category.
                    </p>
                )}

                {visibleProjects < filteredProjects.length && (
                    <div className="load-more-container">
                        <button
                            className="secondary-button"
                            type="button"
                            onClick={function () {
                                setVisibleProjects(function (current) {
                                    return current + 6;
                                });
                            }}
                        >
                            Load more projects ↓
                        </button>
                    </div>
                )}
            </section>

            {/* CONTACT */}
            <section className="section contact-section" id="contact">
                <div className="contact-content">
                    <p className="section-label">04 / GET IN TOUCH</p>

                    <h2>
                        Have a project in <span>mind?</span>
                    </h2>

                    <p>
                        I'm interested in discussing projects, opportunities,
                        and ideas. Feel free to reach out.
                    </p>

                    <a href={"mailto:" + displayEmail} className="primary-button">
                        Let's talk ↗
                    </a>

                    {displayGithub && (
                        <a
                            href={displayGithub}
                            target="_blank"
                            rel="noreferrer"
                            className="contact-github"
                        >
                            GitHub ↗
                        </a>
                    )}

                    <form className="contact-form" onSubmit={handleContactSubmit}>
                        <input
                            type="text"
                            name="name"
                            placeholder="Your name"
                            value={contactForm.name}
                            onChange={handleContactChange}
                            required
                        />

                        <input
                            type="email"
                            name="email"
                            placeholder="Your email"
                            value={contactForm.email}
                            onChange={handleContactChange}
                            required
                        />

                        <input
                            type="text"
                            name="subject"
                            placeholder="Subject"
                            value={contactForm.subject}
                            onChange={handleContactChange}
                        />

                        <textarea
                            name="message"
                            placeholder="Your message..."
                            value={contactForm.message}
                            onChange={handleContactChange}
                            required
                        ></textarea>

                        <button className="primary-button" type="submit">
                            Send message ↗
                        </button>
                    </form>
                </div>
            </section>

            {/* FOOTER */}
            <footer className="footer">
                <p>
                    © {new Date().getFullYear()} {displayName}. All rights reserved.
                </p>

                <div className="footer-links">
                    {displayGithub && (
                        <a href={displayGithub} target="_blank" rel="noreferrer">
                            GitHub ↗
                        </a>
                    )}

                    {displayLinkedin && (
                        <a href={displayLinkedin} target="_blank" rel="noreferrer">
                            LinkedIn ↗
                        </a>
                    )}

                    <a href="#home">Back to top ↑</a>
                </div>
            </footer>

            {/* PROJECT GALLERY MODAL */}
            {selectedProject && (
                <div
                    className="project-modal-overlay"
                    onClick={closeProject}
                    role="presentation"
                >
                    <div
                        className="project-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-label={getProjectTitle(selectedProject)}
                        onClick={function (event) {
                            event.stopPropagation();
                        }}
                    >
                        <button
                            className="project-modal-close"
                            type="button"
                            onClick={closeProject}
                            aria-label="Close project details"
                        >
                            ×
                        </button>

                        {currentGalleryImage && (
                            <div
                                className="project-modal-gallery"
                                onTouchStart={handleTouchStart}
                                onTouchEnd={handleTouchEnd}
                            >
                                <img
                                    className="project-modal-gallery-image"
                                    src={currentGalleryImage}
                                    alt={
                                        getProjectTitle(selectedProject) +
                                        " screenshot " + (galleryIndex + 1)
                                    }
                                />

                                {selectedImages.length > 1 && (
                                    <>
                                        <button
                                            type="button"
                                            className="gallery-arrow gallery-previous"
                                            onClick={previousScreenshot}
                                            aria-label="Previous screenshot"
                                        >
                                            ‹
                                        </button>

                                        <button
                                            type="button"
                                            className="gallery-arrow gallery-next"
                                            onClick={nextScreenshot}
                                            aria-label="Next screenshot"
                                        >
                                            ›
                                        </button>

                                        <span className="gallery-counter">
                                            {galleryIndex + 1} / {selectedImages.length}
                                        </span>
                                    </>
                                )}
                            </div>
                        )}

                        <div className="project-modal-content">
                            <span className="project-category">
                                {getCategory(selectedProject)}
                            </span>

                            <h2>{getProjectTitle(selectedProject)}</h2>

                            <p>{getProjectDescription(selectedProject)}</p>

                            {selectedImages.length > 1 && (
                                <div className="gallery-thumbnails">
                                    {selectedImages.map(function (image, index) {
                                        return (
                                            <button
                                                type="button"
                                                key={image + index}
                                                className={
                                                    galleryIndex === index
                                                        ? "gallery-thumbnail active"
                                                        : "gallery-thumbnail"
                                                }
                                                onClick={function () {
                                                    setGalleryIndex(index);
                                                }}
                                                aria-label={"Show screenshot " + (index + 1)}
                                            >
                                                <img src={image} alt="" />
                                            </button>
                                        );
                                    })}
                                </div>
                            )}

                            <div className="project-technologies">
                                {getTechnologies(selectedProject).map(function (technology, index) {
                                    return (
                                        <span
                                            className="project-technology"
                                            key={technology + index}
                                        >
                                            {technology}
                                        </span>
                                    );
                                })}
                            </div>

                            <div className="project-modal-actions">
                                {getGithubLink(selectedProject) && (
                                    <a
                                        href={getGithubLink(selectedProject)}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="primary-button"
                                    >
                                        GitHub ↗
                                    </a>
                                )}

                                {getProjectLink(selectedProject) && (
                                    <a
                                        href={getProjectLink(selectedProject)}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="secondary-button"
                                    >
                                        Live Demo ↗
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <button
                className="global-theme-toggle"
                onClick={toggleTheme}
                type="button"
                aria-label="Toggle theme"
                title="Toggle theme"
            >
                {theme === "dark" ? "☀" : "☾"}
            </button>
        </div>
    );
}

export default App;

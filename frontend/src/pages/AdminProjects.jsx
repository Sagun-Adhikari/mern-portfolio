
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./AdminProjects.css";

const API = "https://mern-portfolio-ai5s.onrender.com/api/projects";

const technologiesList = [
    "React", "Node.js", "Express", "MongoDB", "JavaScript",
    "HTML5", "CSS3", "Python", "Django", "FastAPI",
    "MySQL", "PHP", "Java", "C++", "Tailwind CSS",
    "Bootstrap", "Vite", "Git", "GitHub", "Socket.IO",
    "OpenCV", "TensorFlow", "NumPy", "Pandas"
];

const technologyIcons = {
    "React": "react/react-original.svg",
    "Node.js": "nodejs/nodejs-original.svg",
    "Express": "express/express-original.svg",
    "MongoDB": "mongodb/mongodb-original.svg",
    "JavaScript": "javascript/javascript-original.svg",
    "HTML5": "html5/html5-original.svg",
    "CSS3": "css3/css3-original.svg",
    "Python": "python/python-original.svg",
    "Django": "django/django-plain.svg",
    "FastAPI": "fastapi/fastapi-original.svg",
    "MySQL": "mysql/mysql-original.svg",
    "PHP": "php/php-original.svg",
    "Java": "java/java-original.svg",
    "C++": "cplusplus/cplusplus-original.svg",
    "Tailwind CSS": "tailwindcss/tailwindcss-original.svg",
    "Bootstrap": "bootstrap/bootstrap-original.svg",
    "Vite": "vitejs/vitejs-original.svg",
    "Git": "git/git-original.svg",
    "GitHub": "github/github-original.svg",
    "Socket.IO": "socketio/socketio-original.svg",
    "OpenCV": "opencv/opencv-original.svg",
    "TensorFlow": "tensorflow/tensorflow-original.svg",
    "NumPy": "numpy/numpy-original.svg",
    "Pandas": "pandas/pandas-original.svg"
};

const ICON_BASE =
    "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/";

const emptyForm = {
    title: "",
    description: "",
    category: "Web",
    technologies: [],
    customTechnologies: "",
    image: "",
    screenshots: "",
    githubUrl: "",
    liveUrl: "",
    featured: false,
    order: 0
};

function AdminProjects() {
    const navigate = useNavigate();

    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyForm);

    const token = localStorage.getItem("adminToken");

    function getHeaders() {
        return {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token
        };
    }

    function logout() {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminUser");
        navigate("/admin");
    }

    function loadProjects() {
        if (!token) {
            navigate("/admin");
            return;
        }

        fetch(API, {
            headers: getHeaders()
        })
            .then(function (response) {
                if (response.status === 401) {
                    logout();
                    throw new Error("Session expired");
                }

                if (!response.ok) {
                    throw new Error("Unable to load projects");
                }

                return response.json();
            })
            .then(function (data) {
                if (Array.isArray(data)) {
                    setProjects(data);
                } else if (Array.isArray(data.projects)) {
                    setProjects(data.projects);
                } else {
                    setProjects([]);
                }

                setLoading(false);
            })
            .catch(function (error) {
                if (error.message !== "Session expired") {
                    setError(error.message);
                }

                setLoading(false);
            });
    }

    useEffect(function () {
        loadProjects();
    }, []);

    function handleChange(event) {
        const name = event.target.name;
        const value = event.target.type === "checkbox"
            ? event.target.checked
            : event.target.value;

        setForm(function (previous) {
            return {
                ...previous,
                [name]: value
            };
        });
    }

    function handleTechnologyChange(technology) {
        setForm(function (previous) {
            const selected = previous.technologies;

            if (selected.includes(technology)) {
                return {
                    ...previous,
                    technologies: selected.filter(function (item) {
                        return item !== technology;
                    })
                };
            }

            return {
                ...previous,
                technologies: [...selected, technology]
            };
        });
    }

    function getScreenshotUrls(value) {
        if (Array.isArray(value)) {
            return value;
        }

        if (typeof value === "string") {
            return value.split(/\r?\n/).map(function (url) {
                return url.trim();
            }).filter(function (url) {
                return url !== "";
            });
        }

        return [];
    }

    function resetForm() {
        setForm({
            ...emptyForm,
            technologies: []
        });

        setEditingId(null);
        setError("");
    }

    function handleSubmit(event) {
        event.preventDefault();

        setSaving(true);
        setError("");
        setMessage("");

        const customTechnologies = form.customTechnologies
            .split(",")
            .map(function (technology) {
                return technology.trim();
            })
            .filter(function (technology) {
                return technology !== "";
            });

        const allTechnologies = [
            ...new Set([
                ...form.technologies,
                ...customTechnologies
            ])
        ];

       const screenshotUrls = getScreenshotUrls(project.screenshots);
        const projectData = {
            title: form.title,
            description: form.description,
            category: form.category,
            technologies: allTechnologies,
            image: form.image,
            screenshots: screenshotUrls,
            githubUrl: form.githubUrl,
            liveUrl: form.liveUrl,
            featured: form.featured,
            order: Number(form.order)
        };

        const url = editingId
            ? API + "/" + editingId
            : API;

        const method = editingId ? "PUT" : "POST";

        fetch(url, {
            method: method,
            headers: getHeaders(),
            body: JSON.stringify(projectData)
        })
            .then(function (response) {
                return response.json().then(function (data) {
                    if (response.status === 401) {
                        logout();
                        throw new Error("Session expired");
                    }

                    if (!response.ok) {
                        throw new Error(
                            data.message || "Failed to save project"
                        );
                    }

                    return data;
                });
            })
            .then(function () {
                setMessage(
                    editingId
                        ? "Project updated successfully."
                        : "Project added successfully."
                );

                resetForm();
                loadProjects();
            })
            .catch(function (error) {
                setError(error.message);
            })
            .finally(function () {
                setSaving(false);
            });
    }

    function editProject(project) {
        const projectTechnologies = Array.isArray(project.technologies)
            ? project.technologies
            : [];

        const knownTechnologies = projectTechnologies.filter(
            function (technology) {
                return technologiesList.includes(technology);
            }
        );

        const customTechnologies = projectTechnologies.filter(
            function (technology) {
                return !technologiesList.includes(technology);
            }
        );

        const screenshotUrls = Array.isArray(project.screenshots)
            ? project.screenshots
            : [];

        setEditingId(project._id);

        setForm({
            title: project.title || "",
            description: project.description || "",
            category: project.category || "Web",
            technologies: knownTechnologies,
            customTechnologies: customTechnologies.join(", "),
            image: project.image || "",
            screenshots: screenshotUrls.join("\n"),
            githubUrl: project.githubUrl || "",
            liveUrl: project.liveUrl || "",
            featured: project.featured || false,
            order: project.order || 0
        });

        setMessage("");
        setError("");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    function deleteProject(id) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this project?"
        );

        if (!confirmed) {
            return;
        }

        fetch(API + "/" + id, {
            method: "DELETE",
            headers: getHeaders()
        })
            .then(function (response) {
                if (response.status === 401) {
                    logout();
                    throw new Error("Session expired");
                }

                if (!response.ok) {
                    throw new Error("Failed to delete project");
                }

                return response.json();
            })
            .then(function () {
                setMessage("Project deleted successfully.");

                if (editingId === id) {
                    resetForm();
                }

                loadProjects();
            })
            .catch(function (error) {
                setError(error.message);
            });
    }

    function getTechnologyIcon(technology) {
        const iconPath = technologyIcons[technology];

        if (!iconPath) {
            return null;
        }

        return ICON_BASE + iconPath;
    }

    const screenshotPreviewUrls = getScreenshotUrls(form.screenshots);

    if (loading) {
        return (
            <div className="admin-loading">
                Loading projects...
            </div>
        );
    }

    return (
        <div className="admin-layout">

            <aside className="admin-sidebar">
                <a href="/" className="admin-logo">
                    Sagun<span>.</span>
                </a>

                <p className="sidebar-label">MAIN MENU</p>

                <Link to="/admin/dashboard" className="sidebar-link">
                    ◈ Dashboard
                </Link>

                <Link to="/admin/projects" className="sidebar-link active">
                    ◈ Projects
                </Link>

                <div className="sidebar-bottom">
                    <button onClick={logout} className="logout-button">
                        ↪ Logout
                    </button>

                    <a href="/" className="sidebar-link">
                        ← View Portfolio
                    </a>
                </div>
            </aside>

            <main className="admin-main">

                <header className="admin-header">
                    <div>
                        <p className="admin-subtitle">CONTENT MANAGEMENT</p>
                        <h1>Projects</h1>
                    </div>

                    <div className="admin-user">
                        <span className="admin-avatar">S</span>
                        <span>Sagun Adhikari</span>
                    </div>
                </header>

                {error && (
                    <div className="admin-error">{error}</div>
                )}

                {message && (
                    <div className="admin-success">{message}</div>
                )}

                <section className="admin-section">

                    <div className="admin-section-heading">
                        <div>
                            <p className="admin-subtitle">PROJECT MANAGEMENT</p>
                            <h2>{editingId ? "Edit Project" : "Add New Project"}</h2>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="admin-form-grid">

                            <div className="admin-field">
                                <label>Project Title *</label>
                                <input
                                    name="title"
                                    value={form.title}
                                    onChange={handleChange}
                                    placeholder="Enter project title"
                                    required
                                />
                            </div>

                            <div className="admin-field">
                                <label>Category *</label>
                                <select
                                    name="category"
                                    value={form.category}
                                    onChange={handleChange}
                                >
                                    <option value="Web">Web Development</option>
                                    <option value="AI">AI / Machine Learning</option>
                                </select>
                            </div>

                            <div className="admin-field full-width">
                                <label>Description *</label>
                                <textarea
                                    name="description"
                                    value={form.description}
                                    onChange={handleChange}
                                    placeholder="Describe your project"
                                    rows="4"
                                    required
                                />
                            </div>

                            <div className="admin-field full-width">
                                <label>Select Technologies</label>

                                <p className="technology-help">
                                    Select all technologies used in this project.
                                </p>

                                <div className="technology-checkbox-grid">
                                    {technologiesList.map(function (technology) {
                                        return (
                                            <label
                                                className={
                                                    form.technologies.includes(technology)
                                                        ? "technology-checkbox selected"
                                                        : "technology-checkbox"
                                                }
                                                key={technology}
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={form.technologies.includes(technology)}
                                                    onChange={function () {
                                                        handleTechnologyChange(technology);
                                                    }}
                                                />
                                                <span>{technology}</span>
                                            </label>
                                        );
                                    })}
                                </div>

                                <div className="selected-tech-count">
                                    {form.technologies.length} technologies selected
                                </div>
                            </div>

                            <div className="admin-field full-width">
                                <label>Other Technologies</label>
                                <input
                                    name="customTechnologies"
                                    value={form.customTechnologies}
                                    onChange={handleChange}
                                    placeholder="Example: LangChain, Redis, Firebase"
                                />
                                <small>
                                    Separate technologies with commas.
                                </small>
                            </div>

                            <div className="admin-field full-width">
                                <label>Project Cover Image URL</label>
                                <input
                                    name="image"
                                    value={form.image}
                                    onChange={handleChange}
                                    placeholder="https://example.com/cover.png"
                                />

                                {form.image && (
                                    <img
                                        src={form.image}
                                        alt="Project cover preview"
                                        className="project-image-preview"
                                    />
                                )}

                                <small>
                                    This is the main image displayed on the project card.
                                </small>
                            </div>

                            <div className="admin-field full-width">
                                <label>Project Screenshots</label>

                                <p className="screenshot-help">
                                    Paste online image URLs below. Enter one URL per line.
                                    These images will appear in the project details popup.
                                </p>

                                <textarea
                                    name="screenshots"
                                    value={form.screenshots}
                                    onChange={handleChange}
                                    placeholder={
                                        "https://example.com/screenshot-1.png\nhttps://example.com/screenshot-2.png\nhttps://example.com/screenshot-3.png"
                                    }
                                    rows="5"
                                    className="screenshots-textarea"
                                />

                                <small>
                                    {screenshotPreviewUrls.length} screenshot URL(s) added.
                                </small>

                                {screenshotPreviewUrls.length > 0 && (
                                    <div className="admin-screenshot-preview-grid">
                                        {screenshotPreviewUrls.map(function (url, index) {
                                            return (
                                                <div
                                                    className="admin-screenshot-preview"
                                                    key={url + index}
                                                >
                                                    <img
                                                        src={url}
                                                        alt={"Screenshot preview " + (index + 1)}
                                                        onError={function (event) {
                                                            event.currentTarget.style.opacity = "0.25";
                                                        }}
                                                    />
                                                    <span>Image {index + 1}</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            <div className="admin-field">
                                <label>GitHub URL</label>
                                <input
                                    name="githubUrl"
                                    value={form.githubUrl}
                                    onChange={handleChange}
                                    placeholder="https://github.com/..."
                                />
                            </div>

                            <div className="admin-field">
                                <label>Live Demo URL</label>
                                <input
                                    name="liveUrl"
                                    value={form.liveUrl}
                                    onChange={handleChange}
                                    placeholder="https://example.com"
                                />
                            </div>

                            <div className="admin-field">
                                <label>Display Order</label>
                                <input
                                    type="number"
                                    name="order"
                                    value={form.order}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="admin-field featured-field">
                                <label>
                                    <input
                                        type="checkbox"
                                        name="featured"
                                        checked={form.featured}
                                        onChange={handleChange}
                                    />
                                    Featured Project
                                </label>
                            </div>

                        </div>

                        <div className="project-form-actions">
                            <button
                                type="submit"
                                className="admin-button"
                                disabled={saving}
                            >
                                {saving
                                    ? "Saving..."
                                    : editingId
                                        ? "Update Project"
                                        : "Add Project"}
                            </button>

                            {editingId && (
                                <button
                                    type="button"
                                    className="cancel-button"
                                    onClick={resetForm}
                                >
                                    Cancel Editing
                                </button>
                            )}
                        </div>

                    </form>
                </section>

                <section className="admin-section">

                    <div className="admin-section-heading">
                        <div>
                            <p className="admin-subtitle">YOUR WORK</p>
                            <h2>All Projects ({projects.length})</h2>
                        </div>
                    </div>

                    {projects.length === 0 ? (
                        <p className="admin-muted">
                            No projects found. Add your first project above.
                        </p>
                    ) : (
                        <div className="admin-project-grid">
                            {projects.map(function (project) {
                                const screenshotCount = Array.isArray(project.screenshots)
                                    ? project.screenshots.length
                                    : 0;

                                return (
                                    <div
                                        className="admin-project-card"
                                        key={project._id}
                                    >
                                        {project.image && (
                                            <img
                                                src={project.image}
                                                alt={project.title}
                                            />
                                        )}

                                        <div className="admin-project-content">

                                            <div className="admin-project-meta">
                                                <span>{project.category}</span>

                                                {project.featured && (
                                                    <span className="featured-label">
                                                        Featured
                                                    </span>
                                                )}

                                                {screenshotCount > 0 && (
                                                    <span className="screenshot-count-label">
                                                        {screenshotCount} screenshots
                                                    </span>
                                                )}
                                            </div>

                                            <h3>{project.title}</h3>
                                            <p>{project.description}</p>

                                            <div className="project-tech-list">
                                                {(project.technologies || []).map(
                                                    function (technology, index) {
                                                        const icon = getTechnologyIcon(technology);

                                                        return (
                                                            <span
                                                                className="project-tech-item"
                                                                key={index}
                                                            >
                                                                {icon ? (
                                                                    <img
                                                                        src={icon}
                                                                        alt=""
                                                                        loading="lazy"
                                                                    />
                                                                ) : (
                                                                    <span className="tech-icon-fallback">
                                                                        {technology.charAt(0).toUpperCase()}
                                                                    </span>
                                                                )}
                                                                {technology}
                                                            </span>
                                                        );
                                                    }
                                                )}
                                            </div>

                                            <div className="admin-project-actions">
                                                <button
                                                    onClick={function () {
                                                        editProject(project);
                                                    }}
                                                    className="edit-button"
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    onClick={function () {
                                                        deleteProject(project._id);
                                                    }}
                                                    className="delete-button"
                                                >
                                                    Delete
                                                </button>
                                            </div>

                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                </section>
            </main>
        </div>
    );
}

export default AdminProjects;

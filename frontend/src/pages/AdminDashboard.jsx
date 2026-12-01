
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Admin.css";

const API = "https://mern-portfolio-ai5s.onrender.com/api";

function ArrayManager(props) {
    const [items, setItems] = useState(props.items || []);
    const [editingIndex, setEditingIndex] = useState(-1);
    const [draft, setDraft] = useState({});

    useEffect(function () {
        setItems(props.items || []);
    }, [props.items]);

    function startAdd() {
        setEditingIndex(-1);
        setDraft(props.fields.reduce(function (result, field) {
            result[field.name] = "";
            return result;
        }, {}));
    }

    function startEdit(index) {
        const item = items[index];

        setEditingIndex(index);

        if (typeof item === "string") {
            setDraft({ value: item });
        } else {
            setDraft({
                ...item
            });
        }
    }

    function handleDraftChange(event) {
        const name = event.target.name;
        const value = event.target.value;

        setDraft(function (previous) {
            return {
                ...previous,
                [name]: value
            };
        });
    }

    function saveItem(event) {
        event.preventDefault();

        let updatedItem;

        if (props.type === "skills") {
            if (!draft.value && !draft.name) {
                return;
            }

            if (
                editingIndex >= 0 &&
                typeof items[editingIndex] === "string"
            ) {
                updatedItem = draft.value;
            } else if (
                editingIndex >= 0 &&
                typeof items[editingIndex] === "object"
            ) {
                const oldItem = items[editingIndex];
                const key = ["name", "skill", "title", "technology"].find(
                    function (field) {
                        return Object.prototype.hasOwnProperty.call(oldItem, field);
                    }
                ) || "name";

                updatedItem = {
                    ...oldItem,
                    [key]: draft.value || draft.name
                };
            } else {
                updatedItem = draft.value || draft.name;
            }
        } else {
            updatedItem = {
                ...(editingIndex >= 0 && typeof items[editingIndex] === "object"
                    ? items[editingIndex]
                    : {}),
                ...draft
            };
        }

        let updatedItems = [...items];

        if (editingIndex >= 0) {
            updatedItems[editingIndex] = updatedItem;
        } else {
            updatedItems.push(updatedItem);
        }

        setItems(updatedItems);
        props.onChange(updatedItems);
        setEditingIndex(-1);
        setDraft({});
    }

    function deleteItem(index) {
        if (!window.confirm("Delete this record?")) {
            return;
        }

        const updatedItems = items.filter(function (_, itemIndex) {
            return itemIndex !== index;
        });

        setItems(updatedItems);
        props.onChange(updatedItems);
    }

    function getItemTitle(item) {
        if (typeof item === "string") {
            return item;
        }

        return (
            item.name ||
            item.skill ||
            item.title ||
            item.degree ||
            item.role ||
            item.institution ||
            item.company ||
            item.technology ||
            "Untitled record"
        );
    }

    return (
        <section className="dashboard-content" id={props.id}>
            <div className="admin-section-heading">
                <div>
                    <h2>{props.title}</h2>
                    <p className="admin-subtitle">{props.description}</p>
                </div>

                <button type="button" onClick={startAdd}>
                    + Add {props.singleName}
                </button>
            </div>

            <div className="admin-record-list">
                {items.length === 0 && (
                    <p>No {props.title.toLowerCase()} added yet.</p>
                )}

                {items.map(function (item, index) {
                    return (
                        <div className="admin-record" key={index}>
                            <div>
                                <strong>{getItemTitle(item)}</strong>

                                {typeof item === "object" && (
                                    <p>
                                        {item.category ||
                                            item.institution ||
                                            item.company ||
                                            item.level ||
                                            item.degree ||
                                            item.role ||
                                            ""}
                                    </p>
                                )}
                            </div>

                            <div className="admin-record-actions">
                                <button
                                    type="button"
                                    onClick={function () {
                                        startEdit(index);
                                    }}
                                >
                                    Edit
                                </button>

                                <button
                                    type="button"
                                    onClick={function () {
                                        deleteItem(index);
                                    }}
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            {(
                editingIndex !== -1 ||
                Object.keys(draft).length > 0
            ) && (
                <form className="admin-record-form" onSubmit={saveItem}>
                    <h3>
                        {editingIndex >= 0
                            ? "Edit " + props.singleName
                            : "Add " + props.singleName}
                    </h3>

                    {props.type === "skills" ? (
                        <div>
                            <label>Skill Name</label>
                            <input
                                name="value"
                                value={draft.value || draft.name || ""}
                                onChange={handleDraftChange}
                                placeholder="e.g. Python"
                                required
                            />
                        </div>
                    ) : (
                        props.fields.map(function (field) {
                            return (
                                <div key={field.name}>
                                    <label>{field.label}</label>

                                    {field.multiline ? (
                                        <textarea
                                            name={field.name}
                                            value={draft[field.name] || ""}
                                            onChange={handleDraftChange}
                                            placeholder={field.placeholder}
                                            rows="3"
                                        />
                                    ) : (
                                        <input
                                            name={field.name}
                                            value={draft[field.name] || ""}
                                            onChange={handleDraftChange}
                                            placeholder={field.placeholder}
                                            required={field.required || false}
                                        />
                                    )}
                                </div>
                            );
                        })
                    )}

                    <div className="admin-record-actions">
                        <button type="submit">Save</button>

                        <button
                            type="button"
                            onClick={function () {
                                setEditingIndex(-1);
                                setDraft({});
                            }}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}
        </section>
    );
}

function AdminDashboard() {
    const navigate = useNavigate();

    const [portfolio, setPortfolio] = useState({});
    const [analytics, setAnalytics] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");

    const token = localStorage.getItem("adminToken");

    useEffect(function () {
        if (!token) {
            navigate("/admin");
            return;
        }

        loadDashboard();
    }, []);

    function loadDashboard() {
        const headers = {
            Authorization: "Bearer " + token
        };

        Promise.all([
            fetch(API + "/admin/portfolio", { headers: headers }),
            fetch(API + "/analytics", { headers: headers })
        ])
            .then(function (responses) {
                if (responses.some(function (response) {
                    return response.status === 401 || response.status === 403;
                })) {
                    logout();
                    return null;
                }

                if (responses.some(function (response) {
                    return !response.ok;
                })) {
                    throw new Error("Failed to load dashboard data.");
                }

                return Promise.all([
                    responses[0].json(),
                    responses[1].json()
                ]);
            })
            .then(function (data) {
                if (!data) return;

                const portfolioData = data[0].portfolio || data[0];
                const analyticsData = data[1];

                setPortfolio(portfolioData);

                setAnalytics(
                    Array.isArray(analyticsData)
                        ? analyticsData
                        : analyticsData.analytics || analyticsData.visitors || []
                );

                setLoading(false);
            })
            .catch(function (error) {
                setMessage(error.message);
                setLoading(false);
            });
    }

    function handleChange(event) {
        const name = event.target.name;
        const value = event.target.value;

        setPortfolio(function (previous) {
            return {
                ...previous,
                [name]: value
            };
        });
    }

    function updateArray(name, items) {
        setPortfolio(function (previous) {
            return {
                ...previous,
                [name]: items
            };
        });
    }

    function savePortfolio(event) {
        event.preventDefault();

        setSaving(true);
        setMessage("");

        fetch(API + "/admin/portfolio", {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: "Bearer " + token
            },
            body: JSON.stringify(portfolio)
        })
            .then(function (response) {
                return response.json().then(function (data) {
                    if (!response.ok) {
                        throw new Error(data.message || "Save failed");
                    }

                    return data;
                });
            })
            .then(function () {
                setMessage("Portfolio updated successfully!");
            })
            .catch(function (error) {
                setMessage(error.message);
            })
            .finally(function () {
                setSaving(false);
            });
    }

    function logout() {
        localStorage.removeItem("adminToken");
        navigate("/admin");
    }

    function formatDate(date) {
        if (!date) return "Date unavailable";

        return new Date(date).toLocaleString();
    }

    if (loading) {
        return <div className="admin-loading">Loading Dashboard...</div>;
    }

    return (
        <div className="dashboard">

            <aside className="dashboard-sidebar">
                <a href="/" className="admin-logo">
                    Sagun<span>.</span>
                </a>

                <p className="sidebar-label">MENU</p>

                <a href="#overview" className="sidebar-link">Overview</a>
                <a href="#profile" className="sidebar-link">Profile Information</a>
                <a href="#skills" className="sidebar-link">Skills</a>
                <a href="#education" className="sidebar-link">Education</a>
                <a href="#experience" className="sidebar-link">Experience</a>
                <a href="/admin/projects" className="sidebar-link">Manage Projects</a>
                <a href="#visitors" className="sidebar-link">Visitors</a>

                <button onClick={logout} className="logout-button">
                    Logout
                </button>
            </aside>

            <main className="dashboard-main">

                <header className="dashboard-header">
                    <div>
                        <p className="admin-label">ADMIN PANEL</p>
                        <h1>Dashboard</h1>
                    </div>

                    <a href="/" target="_blank" rel="noreferrer">
                        View Portfolio ↗
                    </a>
                </header>

                <section id="overview">
                    <h2>Overview</h2>

                    <div className="dashboard-stats">
                        <div className="stat-card">
                            <span>Total Visitors</span>
                            <h3>{analytics.length}</h3>
                        </div>

                        <div className="stat-card">
                            <span>Projects</span>
                            <h3>{(portfolio.projects || []).length}</h3>
                        </div>

                        <div className="stat-card">
                            <span>Skills</span>
                            <h3>{(portfolio.skills || []).length}</h3>
                        </div>

                        <div className="stat-card">
                            <span>Education</span>
                            <h3>{(portfolio.education || []).length}</h3>
                        </div>
                    </div>
                </section>

                <form onSubmit={savePortfolio}>

                    <section className="dashboard-content" id="profile">
                        <h2>Profile Information</h2>

                        <p className="admin-subtitle">
                            Manage your basic portfolio information and links.
                        </p>

                        <label>Name</label>
                        <input
                            name="name"
                            value={portfolio.name || ""}
                            onChange={handleChange}
                            placeholder="Your name"
                        />

                        <label>Role</label>
                        <input
                            name="role"
                            value={portfolio.role || ""}
                            onChange={handleChange}
                            placeholder="Python Developer / Software Engineer"
                        />

                        <label>About</label>
                        <textarea
                            name="about"
                            value={portfolio.about || ""}
                            onChange={handleChange}
                            rows="5"
                            placeholder="Write about yourself"
                        />

                        <label>Email</label>
                        <input
                            name="email"
                            type="email"
                            value={portfolio.email || ""}
                            onChange={handleChange}
                            placeholder="Your email"
                        />

                        <label>Location</label>
                        <input
                            name="location"
                            value={portfolio.location || ""}
                            onChange={handleChange}
                            placeholder="Your location"
                        />

                        <label>Profile Image URL</label>
                        <input
                            name="image"
                            value={
                                portfolio.image ||
                                portfolio.profileImage ||
                                portfolio.photo ||
                                portfolio.avatar ||
                                ""
                            }
                            onChange={handleChange}
                            placeholder="Profile image URL"
                        />

                        <label>GitHub URL</label>
                        <input
                            name="github"
                            value={portfolio.github || ""}
                            onChange={handleChange}
                            placeholder="GitHub URL"
                        />

                        <label>LinkedIn URL</label>
                        <input
                            name="linkedin"
                            value={portfolio.linkedin || ""}
                            onChange={handleChange}
                            placeholder="LinkedIn URL"
                        />

                        <label>Resume / CV URL</label>
                        <input
                            name="resume"
                            value={portfolio.resume || ""}
                            onChange={handleChange}
                            placeholder="Resume download URL"
                        />
                    </section>

                    <ArrayManager
                        id="skills"
                        title="Skills Management"
                        singleName="Skill"
                        type="skills"
                        items={portfolio.skills || []}
                        onChange={function (items) {
                            updateArray("skills", items);
                        }}
                        description="Add, edit and remove your skills."
                        fields={[
                            { name: "name", label: "Skill Name" }
                        ]}
                    />

                    <ArrayManager
                        id="education"
                        title="Education Management"
                        singleName="Education"
                        type="education"
                        items={portfolio.education || []}
                        onChange={function (items) {
                            updateArray("education", items);
                        }}
                        description="Manage your education records."
                        fields={[
                            {
                                name: "degree",
                                label: "Degree / Qualification",
                                placeholder: "Bachelor in Computer Engineering",
                                required: true
                            },
                            {
                                name: "institution",
                                label: "Institution",
                                placeholder: "College or university"
                            },
                            {
                                name: "startYear",
                                label: "Start Year",
                                placeholder: "2022"
                            },
                            {
                                name: "endYear",
                                label: "End Year",
                                placeholder: "2026"
                            },
                            {
                                name: "description",
                                label: "Description",
                                placeholder: "Additional information",
                                multiline: true
                            }
                        ]}
                    />

                    <ArrayManager
                        id="experience"
                        title="Experience Management"
                        singleName="Experience"
                        type="experience"
                        items={portfolio.experience || []}
                        onChange={function (items) {
                            updateArray("experience", items);
                        }}
                        description="Manage work experience and internships."
                        fields={[
                            {
                                name: "role",
                                label: "Job Title",
                                placeholder: "Software Developer Intern",
                                required: true
                            },
                            {
                                name: "company",
                                label: "Company",
                                placeholder: "Company name"
                            },
                            {
                                name: "startDate",
                                label: "Start Date",
                                placeholder: "January 2026"
                            },
                            {
                                name: "endDate",
                                label: "End Date",
                                placeholder: "Present"
                            },
                            {
                                name: "description",
                                label: "Description",
                                placeholder: "Describe your responsibilities",
                                multiline: true
                            }
                        ]}
                    />

                    {message && (
                        <p className="admin-message">{message}</p>
                    )}

                    <button type="submit" disabled={saving}>
                        {saving ? "Saving..." : "Save All Changes"}
                    </button>

                </form>

                <section className="dashboard-content" id="visitors">
                    <h2>Recent Visitors</h2>

                    <p className="admin-subtitle">
                        Privacy-conscious visitor analytics.
                    </p>

                    <div className="visitor-list">
                        {analytics.length === 0 && (
                            <p>No visitor records available.</p>
                        )}

                        {analytics.map(function (visitor, index) {
                            return (
                                <div
                                    className="visitor-item"
                                    key={visitor._id || index}
                                >
                                    <div>
                                        <strong>
                                            {visitor.country ||
                                                visitor.location ||
                                                "Unknown"}
                                        </strong>

                                        <p>
                                            {visitor.page ||
                                                visitor.visitedPage ||
                                                "Portfolio"}
                                        </p>
                                    </div>

                                    <span>
                                        {formatDate(
                                            visitor.createdAt || visitor.viewedAt
                                        )}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </section>

            </main>
        </div>
    );
}

export default AdminDashboard;

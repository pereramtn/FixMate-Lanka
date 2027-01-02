
import { useEffect, useState } from "react";

import {
    FaTools,
    FaBriefcase,
    FaMapMarkerAlt,
    FaFileAlt,
    FaPlus,
    FaTrash,
    FaSave,
    FaSpinner
} from "react-icons/fa";

import Swal from "sweetalert2";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

import "./ProviderServices.css";

const ProviderServices = () => {
    const { token, user } = useAuth();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [formData, setFormData] = useState({
        bio: "",
        skills: [],
        serviceAreas: [],
        experienceYears: 0
    });

    const [skillInput, setSkillInput] = useState("");
    const [areaInput, setAreaInput] = useState("");

    useEffect(() => {
        const loadProviderDetails = async () => {
            try {
                setLoading(true);

                const response = await api.get("/auth/me", {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const provider = response.data.user;
                const profile = provider?.providerProfile || {};

                setFormData({
                    bio: profile.bio || "",
                    skills: profile.skills || [],
                    serviceAreas: profile.serviceAreas || [],
                    experienceYears: profile.experienceYears ?? 0
                });
            } catch (error) {
                Swal.fire({
                    title: "Unable to Load Profile",
                    text:
                        error.response?.data?.message ||
                        "Could not load your service information.",
                    icon: "error",
                    confirmButtonColor: "#A65324"
                });
            } finally {
                setLoading(false);
            }
        };

        if (token) {
            loadProviderDetails();
        }
    }, [token]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const addSkill = () => {
        const skill = skillInput.trim();

        if (!skill) return;

        const alreadyExists = formData.skills.some(
            (item) => item.toLowerCase() === skill.toLowerCase()
        );

        if (alreadyExists) {
            Swal.fire({
                icon: "info",
                title: "Already Added",
                text: "This skill is already in your list.",
                confirmButtonColor: "#A65324"
            });
            return;
        }

        setFormData((previous) => ({
            ...previous,
            skills: [...previous.skills, skill]
        }));

        setSkillInput("");
    };

    const removeSkill = (index) => {
        setFormData((previous) => ({
            ...previous,
            skills: previous.skills.filter((_, i) => i !== index)
        }));
    };

    const addArea = () => {
        const area = areaInput.trim();

        if (!area) return;

        const alreadyExists = formData.serviceAreas.some(
            (item) => item.toLowerCase() === area.toLowerCase()
        );

        if (alreadyExists) {
            Swal.fire({
                icon: "info",
                title: "Already Added",
                text: "This working area is already in your list.",
                confirmButtonColor: "#A65324"
            });
            return;
        }

        setFormData((previous) => ({
            ...previous,
            serviceAreas: [...previous.serviceAreas, area]
        }));

        setAreaInput("");
    };

    const removeArea = (index) => {
        setFormData((previous) => ({
            ...previous,
            serviceAreas: previous.serviceAreas.filter(
                (_, i) => i !== index
            )
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (formData.skills.length === 0) {
            Swal.fire({
                icon: "warning",
                title: "Skills Required",
                text: "Please add at least one service skill.",
                confirmButtonColor: "#A65324"
            });
            return;
        }

        if (formData.serviceAreas.length === 0) {
            Swal.fire({
                icon: "warning",
                title: "Working Areas Required",
                text: "Please add at least one working area.",
                confirmButtonColor: "#A65324"
            });
            return;
        }

        if (
            Number(formData.experienceYears) < 0 ||
            Number(formData.experienceYears) > 10
        ) {
            Swal.fire({
                icon: "warning",
                title: "Invalid Experience",
                text: "Experience must be between 0 and 10 years.",
                confirmButtonColor: "#A65324"
            });
            return;
        }

        try {
            setSaving(true);

            const payload = {
                bio: formData.bio.trim(),
                skills: formData.skills,
                serviceAreas: formData.serviceAreas,
                experienceYears: Number(formData.experienceYears)
            };

            await api.patch("/providers/me", payload, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            Swal.fire({
                icon: "success",
                title: "Services Updated!",
                text: "Your service information has been saved successfully.",
                confirmButtonColor: "#A65324"
            });
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Update Failed",
                text:
                    error.response?.data?.message ||
                    "Unable to update your service information.",
                confirmButtonColor: "#A65324"
            });
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="provider-services-loading">
                <FaSpinner className="services-spinner" />
                <p>Loading your services...</p>
            </div>
        );
    }

    return (
        <div className="provider-services-page">

            {/* PAGE HEADING */}

            <div className="provider-services-heading">
                <div>
                    <h2>My Services</h2>
                    <p>
                        Manage your skills, experience and working areas.
                    </p>
                </div>

                <div className="provider-services-icon">
                    <FaTools />
                </div>
            </div>

            {/* PROVIDER INFORMATION */}

            <div className="provider-services-info">
                <div className="provider-services-avatar">
                    {(user?.fullName || "P").charAt(0).toUpperCase()}
                </div>

                <div>
                    <h4>{user?.fullName || "Provider"}</h4>
                    <p>Service Provider</p>
                </div>
            </div>

            {/* SERVICE FORM */}

            <form
                className="provider-services-form"
                onSubmit={handleSubmit}
            >

                {/* DESCRIPTION */}

                <div className="services-form-section">
                    <div className="services-section-title">
                        <FaFileAlt />
                        <div>
                            <h4>Service Description</h4>
                            <p>Tell customers about your services.</p>
                        </div>
                    </div>

                    <label htmlFor="bio">About Your Services</label>

                    <textarea
                        id="bio"
                        name="bio"
                        rows="5"
                        maxLength="500"
                        placeholder="Describe your services, experience and what makes you a trusted professional..."
                        value={formData.bio}
                        onChange={handleChange}
                    />

                    <div className="services-character-count">
                        {formData.bio.length}/500 characters
                    </div>
                </div>

                {/* EXPERIENCE */}

                <div className="services-form-section">
                    <div className="services-section-title">
                        <FaBriefcase />
                        <div>
                            <h4>Professional Experience</h4>
                            <p>Update your years of experience.</p>
                        </div>
                    </div>

                    <label htmlFor="experienceYears">
                        Experience (Years)
                    </label>

                    <input
                        type="number"
                        id="experienceYears"
                        name="experienceYears"
                        min="0"
                        max="10"
                        value={formData.experienceYears}
                        onChange={handleChange}
                    />
                </div>

                {/* SKILLS */}

                <div className="services-form-section">
                    <div className="services-section-title">
                        <FaTools />
                        <div>
                            <h4>My Skills & Services</h4>
                            <p>Add the services you can provide.</p>
                        </div>
                    </div>

                    <div className="services-add-input">
                        <input
                            type="text"
                            placeholder="Enter a skill (e.g. Electrical Repairs)"
                            value={skillInput}
                            onChange={(event) =>
                                setSkillInput(event.target.value)
                            }
                            onKeyDown={(event) => {
                                if (event.key === "Enter") {
                                    event.preventDefault();
                                    addSkill();
                                }
                            }}
                        />

                        <button
                            type="button"
                            onClick={addSkill}
                        >
                            <FaPlus /> Add Skill
                        </button>
                    </div>

                    <div className="services-tags-list">
                        {formData.skills.map((skill, index) => (
                            <div className="service-tag" key={`${skill}-${index}`}>
                                <span>{skill}</span>

                                <button
                                    type="button"
                                    onClick={() => removeSkill(index)}
                                    aria-label={`Remove ${skill}`}
                                >
                                    <FaTrash />
                                </button>
                            </div>
                        ))}

                        {formData.skills.length === 0 && (
                            <p className="services-no-items">
                                No skills added yet.
                            </p>
                        )}
                    </div>
                </div>

                {/* WORKING AREAS */}

                <div className="services-form-section">
                    <div className="services-section-title">
                        <FaMapMarkerAlt />
                        <div>
                            <h4>Working Areas</h4>
                            <p>Choose the areas where you provide services.</p>
                        </div>
                    </div>

                    <div className="services-add-input">
                        <input
                            type="text"
                            placeholder="Enter a city or district"
                            value={areaInput}
                            onChange={(event) =>
                                setAreaInput(event.target.value)
                            }
                            onKeyDown={(event) => {
                                if (event.key === "Enter") {
                                    event.preventDefault();
                                    addArea();
                                }
                            }}
                        />

                        <button
                            type="button"
                            onClick={addArea}
                        >
                            <FaPlus /> Add Area
                        </button>
                    </div>

                    <div className="services-tags-list">
                        {formData.serviceAreas.map((area, index) => (
                            <div className="service-tag area-tag" key={`${area}-${index}`}>
                                <FaMapMarkerAlt />
                                <span>{area}</span>

                                <button
                                    type="button"
                                    onClick={() => removeArea(index)}
                                    aria-label={`Remove ${area}`}
                                >
                                    <FaTrash />
                                </button>
                            </div>
                        ))}

                        {formData.serviceAreas.length === 0 && (
                            <p className="services-no-items">
                                No working areas added yet.
                            </p>
                        )}
                    </div>
                </div>

                {/* SAVE BUTTON */}

                <div className="services-form-actions">
                    <button
                        type="submit"
                        className="services-save-button"
                        disabled={saving}
                    >
                        {saving ? (
                            <>
                                <FaSpinner className="services-button-spinner" />
                                Saving...
                            </>
                        ) : (
                            <>
                                <FaSave />
                                Save Changes
                            </>
                        )}
                    </button>
                </div>

            </form>
        </div>
    );
};

export default ProviderServices;

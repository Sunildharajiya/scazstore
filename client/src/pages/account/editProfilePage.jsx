
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getProfile,
  updateProfile,
} from "../../services/accountApi.js";

const EditProfile = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    userName: "",
    email: "",
    mobile: "",
    secondryMobile: "",
    deliveryAddress: {
      pincode: "",
      fullAddress: "",
    },
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch existing user profile
  useEffect(() => {
    let active = true;

    const fetchProfile = async () => {
      try {
        const result = await getProfile();

        const user = result.userdata || result.user;

        if (!user) {
          throw new Error("User profile not found.");
        }

        if (!active) return;

        setFormData({
          firstName: user.firstName || "",
          lastName: user.lastName || "",
          userName: user.userName || "",
          email: user.email || "",
          mobile: user.mobile || "",
          secondryMobile: user.secondryMobile || "",

          deliveryAddress: {
            pincode:
              user.deliveryAddress?.pincode || "",

            fullAddress:
              user.deliveryAddress?.fullAddress || "",
          },
        });
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchProfile();

    return () => {
      active = false;
    };
  }, []);

  // Handle personal information inputs
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle delivery address inputs
  const handleAddressChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,

      deliveryAddress: {
        ...prev.deliveryAddress,
        [name]: value,
      },
    }));
  };

  // Submit profile updates
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    // Basic validation
    if (
      !formData.firstName.trim() ||
      !formData.lastName.trim() ||
      !formData.userName.trim()
    ) {
      setError("Please fill in all required personal details.");
      return;
    }

    if (
      formData.deliveryAddress.pincode &&
      !/^\d{6}$/.test(formData.deliveryAddress.pincode.trim())
    ) {
      setError("Please enter a valid 6-digit pincode.");
      return;
    }

    if (
      formData.secondryMobile.trim() &&
      !/^\d{10}$/.test(formData.secondryMobile.trim())
    ) {
      setError("Please enter a valid 10-digit secondary mobile number.");
      return;
    }

    setSaving(true);

    try {
      // Only editable fields are sent to backend
      const payload = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        userName: formData.userName.trim(),

        secondryMobile:
          formData.secondryMobile.trim(),

        deliveryAddress: {
          pincode:
            formData.deliveryAddress.pincode.trim(),

          fullAddress:
            formData.deliveryAddress.fullAddress.trim(),
        },
      };

      const result = await updateProfile(payload);

      setSuccess(
        result.message || "Profile updated successfully!"
      );

      // Return to profile after successful update
      setTimeout(() => {
        navigate("/profile");
      }, 1200);

    } catch (err) {
      setError(
        err.message || "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  // Shared input styles
  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100";

  const readOnlyClass =
    "w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-100 px-4 py-3 text-sm text-gray-500 outline-none";

  const labelClass =
    "mb-2 block text-sm font-medium text-gray-700";

  // Loading screen
  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-gray-50">
        <p className="animate-pulse text-sm font-medium text-gray-500">
          Loading your profile...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">

      <div className="mx-auto max-w-3xl">

        {/* Header */}
        <div className="mb-8">

          <button
            type="button"
            onClick={() => navigate("/profile")}
            className="mb-4 text-sm font-medium text-green-600 transition hover:text-green-700"
          >
            ← Back to Profile
          </button>

          <h1 className="text-3xl font-bold text-gray-900">
            Edit Profile
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage your personal information and delivery details.
          </p>

        </div>

        <form onSubmit={handleSubmit}>

          {/* Personal Information */}
          <section className="mb-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">

            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-900">
                Personal Information
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                Update your basic account details.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

              <div>
                <label className={labelClass}>
                  First Name *
                </label>

                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="First name"
                  maxLength={50}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>
                  Last Name *
                </label>

                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Last name"
                  maxLength={50}
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Username *
                </label>

                <input
                  type="text"
                  name="userName"
                  value={formData.userName}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Username"
                  maxLength={30}
                  required
                />
              </div>

            </div>

          </section>

          {/* Account Information */}
          <section className="mb-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">

            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-900">
                Account Information
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                Registered contact details cannot be changed here.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

              <div>
                <label className={labelClass}>
                  Email Address
                </label>

                <input
                  type="email"
                  value={formData.email}
                  readOnly
                  disabled
                  className={readOnlyClass}
                />

                <p className="mt-1 text-xs text-gray-400">
                  Primary email is protected.
                </p>
              </div>

              <div>
                <label className={labelClass}>
                  Primary Mobile Number
                </label>

                <input
                  type="tel"
                  value={formData.mobile}
                  readOnly
                  disabled
                  className={readOnlyClass}
                />

                <p className="mt-1 text-xs text-gray-400">
                  Primary mobile is protected.
                </p>
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Secondary Mobile Number
                </label>

                <input
                  type="tel"
                  name="secondryMobile"
                  value={formData.secondryMobile}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Enter secondary mobile number"
                  maxLength={10}
                />

                <p className="mt-1 text-xs text-gray-400">
                  Optional alternate contact number.
                </p>
              </div>

            </div>

          </section>

          {/* Delivery Address */}
          <section className="mb-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">

            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-900">
                Delivery Address
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                Keep your delivery information up to date.
              </p>
            </div>

            <div className="space-y-5">

              <div>
                <label className={labelClass}>
                  Full Address *
                </label>

                <textarea
                  name="fullAddress"
                  value={formData.deliveryAddress.fullAddress}
                  onChange={handleAddressChange}
                  rows={4}
                  className={`${inputClass} resize-none`}
                  placeholder="House number, street, area, city..."
                  maxLength={500}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>
                  Pincode *
                </label>

                <input
                  type="text"
                  name="pincode"
                  inputMode="numeric"
                  value={formData.deliveryAddress.pincode}
                  onChange={handleAddressChange}
                  className={inputClass}
                  placeholder="Enter 6-digit pincode"
                  maxLength={6}
                  required
                />
              </div>

            </div>

          </section>

          {/* Feedback */}
          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600"
            >
              {error}
            </div>
          )}

          {success && (
            <div
              role="status"
              className="mb-5 rounded-xl border border-green-100 bg-green-50 p-4 text-sm text-green-700"
            >
              {success}
            </div>
          )}

          {/* Form Actions */}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

            <button
              type="button"
              onClick={() => navigate("/profile")}
              disabled={saving}
              className="rounded-xl border border-gray-200 bg-white px-7 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-green-600 px-8 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Saving Changes..." : "Save Changes"}
            </button>

          </div>

        </form>

      </div>

    </div>
  );
};

export default EditProfile;

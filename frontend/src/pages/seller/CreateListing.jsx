import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { z } from "zod";
import api from "../../api/axios.js";
import DashboardLayout from "../../components/layout/DashboardLayout.jsx";

const CATEGORIES = [
  "Guest Post",
  "Link Insertion",
  "Sponsored Post",
  "Homepage Link",
  "Niche Edit",
];

const listingSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),

  description: z.string().min(20, "Description must be at least 20 characters"),

  category: z.enum(CATEGORIES, {
    errorMap: () => ({
      message: "Please select a category",
    }),
  }),

  price: z
    .number({
      invalid_type_error: "Price must be a number",
    })
    .positive("Price must be greater than 0"),

  website_url: z.string().url("Please enter a valid URL (include https://)"),

  domain_authority: z
    .number({
      invalid_type_error: "DA must be a number",
    })
    .int()
    .min(0)
    .max(100, "DA must be between 0 and 100"),

  domain_rating: z
    .number({
      invalid_type_error: "DR must be a number",
    })
    .int()
    .min(0)
    .max(100, "DR must be between 0 and 100"),

  delivery_time_days: z
    .number({
      invalid_type_error: "Delivery time must be a number",
    })
    .int()
    .positive("Delivery time must be at least 1 day"),
});

const INITIAL_FORM = {
  title: "",
  description: "",
  category: "",
  price: "",
  website_url: "",
  domain_authority: "",
  domain_rating: "",
  delivery_time_days: "",
};

/*
|--------------------------------------------------------------------------
| Reusable Field Component
|--------------------------------------------------------------------------
| IMPORTANT:
| This component is outside CreateListing.
| This prevents React from remounting the input on every keystroke.
|--------------------------------------------------------------------------
*/

const Field = ({
  label,
  name,
  type = "text",
  placeholder,
  min,
  max,
  value,
  error,
  onChange,
}) => {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>

      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        min={min}
        max={max}
        className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
          error ? "border-red-400 bg-red-50" : "border-gray-300"
        }`}
      />

      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  );
};

export default function CreateListing() {
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  /*
  |--------------------------------------------------------------------------
  | Handle Input Changes
  |--------------------------------------------------------------------------
  */

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: undefined,
    }));

    setServerError("");
  };

  /*
  |--------------------------------------------------------------------------
  | Validate Form
  |--------------------------------------------------------------------------
  */

  const validate = () => {
    const parsed = {
      ...form,

      price: form.price !== "" ? Number(form.price) : undefined,

      domain_authority:
        form.domain_authority !== ""
          ? Number(form.domain_authority)
          : undefined,

      domain_rating:
        form.domain_rating !== "" ? Number(form.domain_rating) : undefined,

      delivery_time_days:
        form.delivery_time_days !== ""
          ? Number(form.delivery_time_days)
          : undefined,
    };

    const result = listingSchema.safeParse(parsed);

    if (!result.success) {
      const fieldErrors = {};

      result.error.errors.forEach((error) => {
        if (error.path[0]) {
          fieldErrors[error.path[0]] = error.message;
        }
      });

      setErrors(fieldErrors);

      return null;
    }

    return result.data;
  };

  /*
  |--------------------------------------------------------------------------
  | Submit Form
  |--------------------------------------------------------------------------
  */

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validated = validate();

    if (!validated) {
      return;
    }

    setSubmitting(true);
    setServerError("");

    try {
      await api.post("/listings", validated);

      toast.success("Listing created successfully!");

      navigate("/seller/listings");
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Failed to create listing. Please try again.";

      setServerError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  /*
  |--------------------------------------------------------------------------
  | Render
  |--------------------------------------------------------------------------
  */

  return (
    <DashboardLayout role="seller">
      <div className="max-w-2xl">
        {/* Page Heading */}
        <h1 className="text-2xl font-bold text-gray-900 mb-6">
          Create New Listing
        </h1>

        {/* Server Error */}
        {serverError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
            {serverError}
          </div>
        )}

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 flex flex-col gap-5"
        >
          {/* ------------------------------------------------------------- */}
          {/* Title */}
          {/* ------------------------------------------------------------- */}

          <Field
            label="Title *"
            name="title"
            placeholder="e.g. Guest Post on TechCrunch"
            value={form.title}
            error={errors.title}
            onChange={handleChange}
          />

          {/* ------------------------------------------------------------- */}
          {/* Description */}
          {/* ------------------------------------------------------------- */}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description *
            </label>

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={4}
              placeholder="Describe the website, audience, niche, and what kind of content you accept…"
              className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none ${
                errors.description
                  ? "border-red-400 bg-red-50"
                  : "border-gray-300"
              }`}
            />

            {errors.description && (
              <p className="text-xs text-red-600 mt-1">{errors.description}</p>
            )}
          </div>

          {/* ------------------------------------------------------------- */}
          {/* Category */}
          {/* ------------------------------------------------------------- */}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category *
            </label>

            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.category ? "border-red-400 bg-red-50" : "border-gray-300"
              }`}
            >
              <option value="">Select a category</option>

              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            {errors.category && (
              <p className="text-xs text-red-600 mt-1">{errors.category}</p>
            )}
          </div>

          {/* ------------------------------------------------------------- */}
          {/* Website URL */}
          {/* ------------------------------------------------------------- */}

          <Field
            label="Website URL *"
            name="website_url"
            type="url"
            placeholder="https://yourwebsite.com"
            value={form.website_url}
            error={errors.website_url}
            onChange={handleChange}
          />

          {/* ------------------------------------------------------------- */}
          {/* Numeric Fields */}
          {/* ------------------------------------------------------------- */}

          <div className="grid grid-cols-2 gap-4">
            {/* Price */}
            <Field
              label="Price (₹) *"
              name="price"
              type="number"
              placeholder="e.g. 2500"
              min="1"
              value={form.price}
              error={errors.price}
              onChange={handleChange}
            />

            {/* Delivery Time */}
            <Field
              label="Delivery Time (days) *"
              name="delivery_time_days"
              type="number"
              placeholder="e.g. 7"
              min="1"
              value={form.delivery_time_days}
              error={errors.delivery_time_days}
              onChange={handleChange}
            />

            {/* Domain Authority */}
            <Field
              label="Domain Authority (DA) *"
              name="domain_authority"
              type="number"
              placeholder="0–100"
              min="0"
              max="100"
              value={form.domain_authority}
              error={errors.domain_authority}
              onChange={handleChange}
            />

            {/* Domain Rating */}
            <Field
              label="Domain Rating (DR) *"
              name="domain_rating"
              type="number"
              placeholder="0–100"
              min="0"
              max="100"
              value={form.domain_rating}
              error={errors.domain_rating}
              onChange={handleChange}
            />
          </div>

          {/* ------------------------------------------------------------- */}
          {/* Buttons */}
          {/* ------------------------------------------------------------- */}

          <div className="flex gap-3 pt-2">
            {/* Create Listing */}
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 bg-blue-600 text-white font-semibold py-2.5 rounded-xl hover:bg-blue-700 disabled:opacity-60 transition-colors"
            >
              {submitting ? "Creating…" : "Create Listing"}
            </button>

            {/* Cancel */}
            <button
              type="button"
              onClick={() => navigate("/seller/listings")}
              className="px-5 py-2.5 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}

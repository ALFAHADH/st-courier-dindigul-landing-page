import { useState } from "react";
import api from "../lib/api";

const services = [
  "Domestic Courier",
  "International Courier",
  "E-commerce Shipping",
  "Priority Courier",
  "To-Pay Service",
  "Doorstep Pickup & Delivery"
];

const courierTypes = [
  "Domestic",
  "International",
  "E-commerce",
  "Priority",
  "To-Pay",
  "Doorstep"
];

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    customer_name: "",
    phone_number: "",
    pickup_address: "",
    destination_address: "",
    courier_type: "",
    parcel_weight: "",
    message: ""
  });

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (
      !form.customer_name ||
      !form.phone_number ||
      !form.pickup_address ||
      !form.destination_address ||
      !form.courier_type ||
      !form.parcel_weight
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    setLoading(true);
    try {
      await api.post("/api/pickup-request", form);
      setMessage("Pickup request submitted successfully.");
      setForm({
        customer_name: "",
        phone_number: "",
        pickup_address: "",
        destination_address: "",
        courier_type: "",
        parcel_weight: "",
        message: ""
      });
    } catch (err) {
      const apiError = err?.response?.data?.error || "Submission failed.";
      setError(apiError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#F7F9FC]">
      <header className="bg-white/95 backdrop-blur border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-brandBlue text-white grid place-items-center font-semibold">
              ST
            </div>
            <div>
              <div className="text-brandBlueDark font-semibold">ST Courier Pvt Ltd</div>
              <div className="text-xs text-slate-500">Dindigul Bus Stand Branch (DDL)</div>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm text-slate-600 font-medium">
            <a href="#home" className="hover:text-brandBlueDark">Home</a>
            <a href="#services" className="hover:text-brandBlueDark">Services</a>
            <a href="#book" className="hover:text-brandBlueDark">Book Pickup</a>
            <a href="#contact" className="hover:text-brandBlueDark">Contact</a>
          </nav>
          <a
            href="tel:+918489858584"
            className="bg-brandRed text-white px-4 py-2 rounded-lg text-sm font-semibold"
          >
            Call Now
          </a>
        </div>
      </header>

      <section id="home" className="bg-gradient-to-br from-[#F7F9FC] to-[#EAF1FF]">
        <div className="max-w-6xl mx-auto px-6 py-16 grid md:grid-cols-[1.2fr_0.8fr] gap-12 items-center">
          <div>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-blue-200 bg-white text-xs font-semibold text-brandBlue">
              Fast • Reliable • Affordable
            </span>
            <h1 className="mt-4 text-3xl md:text-4xl font-semibold text-brandBlueDark">
              Fast, Reliable & Affordable Courier Services in Dindigul
            </h1>
            <p className="mt-3 text-slate-600">
              Doorstep pickup, secure handling, and nationwide reach from the Dindigul Bus Stand Branch.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#book" className="bg-brandRed text-white px-5 py-3 rounded-lg font-semibold">
                Book Pickup
              </a>
              <a href="tel:+918489858584" className="border border-brandBlue text-brandBlue px-5 py-3 rounded-lg font-semibold">
                Call Now
              </a>
              <a
                href="https://wa.me/918489858584?text=Hello%20ST%20Courier%2C%20I%20need%20a%20doorstep%20pickup%20in%20Dindigul."
                className="bg-[#25D366] text-white px-5 py-3 rounded-lg font-semibold"
              >
                WhatsApp Contact
              </a>
            </div>
          </div>
          <div className="bg-white border border-blue-200 rounded-2xl p-6 shadow-lg">
            <div className="text-brandBlue font-semibold">Courier Fleet</div>
            <div className="mt-4 h-48 bg-[#EAF1FF] rounded-xl"></div>
          </div>
        </div>
      </section>

      <section id="services" className="bg-white">
        <div className="max-w-6xl mx-auto px-6 py-14">
          <h2 className="text-2xl font-semibold text-brandBlueDark">Services</h2>
          <p className="text-slate-600 mt-2">Courier and logistics services with local pickup support.</p>
          <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {services.map((service, index) => (
              <div key={service} className="bg-[#F7F9FC] border border-slate-200 rounded-xl p-5">
                <div className={`w-10 h-10 rounded-full ${index % 2 === 0 ? "bg-brandBlue" : "bg-brandRed"}`} />
                <h3 className="mt-3 font-semibold text-brandBlueDark">{service}</h3>
                <p className="text-sm text-slate-500 mt-1">Reliable handling with quick processing.</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="book" className="bg-[#F7F9FC]">
        <div className="max-w-6xl mx-auto px-6 py-14 grid lg:grid-cols-[1.2fr_0.8fr] gap-10">
          <div>
            <h2 className="text-2xl font-semibold text-brandBlueDark">Pickup Request Form</h2>
            <p className="text-slate-600 mt-2">Fill the details and we will arrange doorstep pickup.</p>
            <form onSubmit={handleSubmit} className="mt-6 grid gap-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <input
                  className="w-full px-4 py-3 rounded-lg border border-slate-200 bg-white"
                  placeholder="Customer Name"
                  name="customer_name"
                  value={form.customer_name}
                  onChange={handleChange}
                />
                <input
                  className="w-full px-4 py-3 rounded-lg border border-slate-200 bg-white"
                  placeholder="Phone Number"
                  name="phone_number"
                  value={form.phone_number}
                  onChange={handleChange}
                />
              </div>
              <input
                className="w-full px-4 py-3 rounded-lg border border-slate-200 bg-white"
                placeholder="Pickup Address"
                name="pickup_address"
                value={form.pickup_address}
                onChange={handleChange}
              />
              <input
                className="w-full px-4 py-3 rounded-lg border border-slate-200 bg-white"
                placeholder="Destination Address"
                name="destination_address"
                value={form.destination_address}
                onChange={handleChange}
              />
              <div className="grid sm:grid-cols-2 gap-4">
                <select
                  className="w-full px-4 py-3 rounded-lg border border-slate-200 bg-white"
                  name="courier_type"
                  value={form.courier_type}
                  onChange={handleChange}
                >
                  <option value="">Courier Type</option>
                  {courierTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
                <input
                  className="w-full px-4 py-3 rounded-lg border border-slate-200 bg-white"
                  placeholder="Parcel Weight (kg)"
                  name="parcel_weight"
                  value={form.parcel_weight}
                  onChange={handleChange}
                />
              </div>
              <textarea
                className="w-full px-4 py-3 rounded-lg border border-slate-200 bg-white"
                rows="4"
                placeholder="Message / Notes"
                name="message"
                value={form.message}
                onChange={handleChange}
              />
              {error ? <p className="text-sm text-red-600">{error}</p> : null}
              {message ? <p className="text-sm text-green-600">{message}</p> : null}
              <button
                type="submit"
                disabled={loading}
                className="bg-brandRed text-white px-6 py-3 rounded-lg font-semibold disabled:opacity-70"
              >
                {loading ? "Submitting..." : "Submit Pickup Request"}
              </button>
            </form>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-brandBlueDark">Why Book With Us</h3>
            <ul className="mt-4 text-sm text-slate-600 space-y-2">
              <li>• Doorstep pickup across Dindigul</li>
              <li>• Domestic & International coverage</li>
              <li>• Fast tracking and reliable delivery</li>
              <li>• Affordable and transparent pricing</li>
            </ul>
          </div>
        </div>
      </section>

      <section id="contact" className="bg-white">
        <div className="max-w-6xl mx-auto px-6 py-14 grid md:grid-cols-[1fr_1.2fr] gap-10 items-center">
          <div>
            <h2 className="text-2xl font-semibold text-brandBlueDark">Branch Details</h2>
            <p className="text-slate-600 mt-2">8, Spencer Compound, Thiruvallur Salai, Near Bus Stand, Dindigul – 624003</p>
            <p className="text-brandRed mt-3 font-semibold">Call: 84898 58584</p>
          </div>
          <div className="h-52 bg-[#EAF1FF] border border-blue-200 rounded-xl flex items-center justify-center text-brandBlue">
            Google Maps
          </div>
        </div>
      </section>

      <footer className="bg-brandBlueDark text-white">
        <div className="max-w-6xl mx-auto px-6 py-8 space-y-2 text-sm">
          <div className="font-semibold">ST Courier Pvt Ltd — Dindigul Bus Stand Branch (DDL)</div>
          <div>8, Spencer Compound, Thiruvallur Salai, Near Bus Stand, Dindigul – 624003</div>
          <div>Contact: 84898 58584</div>
          <div>Authorized Franchise of ST Courier Private Limited</div>
          <div className="text-slate-300">Social: Facebook · Instagram · WhatsApp</div>
        </div>
      </footer>
    </div>
  );
}

import React, { useState, useEffect } from "react";
import { Hospital, Appointment } from "../types";
import { MapPin, Navigation, Star, DollarSign, Clock, ShieldCheck, Heart, Search, Filter, Calendar, Check } from "lucide-react";
import { APIProvider, Map, AdvancedMarker, Pin, InfoWindow } from "@vis.gl/react-google-maps";

// Standard preset Mock Hospitals list with geographic offsets
const MOCK_HOSPITALS: Hospital[] = [
  {
    id: "hosp_1",
    name: "Metropolitan Cardiac Care Center",
    specialties: ["Cardiologist", "Emergency", "General Medicine"],
    address: "712 Broadway Blvd, Core City",
    location: { lat: 37.7749, lng: -122.4194 },
    rating: 4.8,
    consultationFee: 150,
    insuranceAccepted: ["UnitedHealth", "BlueShield", "Cigna", "Aetna"],
    type: "Private",
    isOpenNow: true,
    phone: "+1 (555) 438-2093",
    isVerified: true,
    distanceKm: 1.2,
    travelTimeMin: 6
  },
  {
    id: "hosp_2",
    name: "Radiant Dermatology Clinic",
    specialties: ["Dermatologist", "Minor Surgery"],
    address: "154 Wellness Parkway, Core City",
    location: { lat: 37.7833, lng: -122.4167 },
    rating: 4.6,
    consultationFee: 120,
    insuranceAccepted: ["BlueShield", "Cigna", "Humana"],
    type: "Private",
    isOpenNow: true,
    phone: "+1 (555) 891-3094",
    isVerified: true,
    distanceKm: 2.8,
    travelTimeMin: 12
  },
  {
    id: "hosp_3",
    name: "City Maternity & Women's Hospital",
    specialties: ["Gynecologist", "Pediatrician", "Emergency"],
    address: "240 Motherhood Ave, Eastside",
    location: { lat: 37.7699, lng: -122.4468 },
    rating: 4.9,
    consultationFee: 130,
    insuranceAccepted: ["UnitedHealth", "Aetna", "Medicaid"],
    type: "Private",
    isOpenNow: true,
    phone: "+1 (555) 501-4491",
    isVerified: true,
    distanceKm: 4.5,
    travelTimeMin: 18
  },
  {
    id: "hosp_4",
    name: "St. Jude Children's Wellness Clinic",
    specialties: ["Pediatrician", "General Medicine"],
    address: "980 Rainbow Lane, West Hills",
    location: { lat: 37.7599, lng: -122.4368 },
    rating: 4.7,
    consultationFee: 90,
    insuranceAccepted: ["UnitedHealth", "BlueShield", "Medicaid", "ChildHealth"],
    type: "Private",
    isOpenNow: true,
    phone: "+1 (555) 301-4821",
    isVerified: true,
    distanceKm: 3.1,
    travelTimeMin: 11
  },
  {
    id: "hosp_5",
    name: "County General Trauma & ER",
    specialties: ["Emergency", "General Medicine", "Cardiologist", "Gynecologist", "Pediatrician"],
    address: "100 Government Circle, Center Plaza",
    location: { lat: 37.7785, lng: -122.4102 },
    rating: 4.2,
    consultationFee: 30,
    insuranceAccepted: ["All Insurances", "Medicare", "Medicaid", "Uninsured"],
    type: "Government",
    isOpenNow: true,
    phone: "+1 (555) 911-2030",
    isVerified: true,
    distanceKm: 0.8,
    travelTimeMin: 4
  }
];

interface HospitalFinderProps {
  onAddBooking: (booking: Appointment) => void;
  initialQuery?: string;
}

export default function HospitalFinder({ onAddBooking, initialQuery = "" }: HospitalFinderProps) {
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>("All");
  const [selectedType, setSelectedType] = useState<string>("All");
  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(MOCK_HOSPITALS[0]);
  const [showFilters, setShowFilters] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);

  // Booking Form State
  const [doctorName, setDoctorName] = useState("");
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Filter conditions
  const [maxFee, setMaxFee] = useState<number>(200);
  const [minRating, setMinRating] = useState<number>(0);

  // Update searchQuery if parent initialQuery changes
  useEffect(() => {
    if (initialQuery) {
      setSearchQuery(initialQuery);
      // Auto-select specialty if query matches a known medical specialist category
      if (initialQuery.toLowerCase().includes("heart") || initialQuery.toLowerCase().includes("cardio")) {
        setSelectedSpecialty("Cardiologist");
      } else if (initialQuery.toLowerCase().includes("skin") || initialQuery.toLowerCase().includes("derma")) {
        setSelectedSpecialty("Dermatologist");
      } else if (initialQuery.toLowerCase().includes("pregnant") || initialQuery.toLowerCase().includes("gyne")) {
        setSelectedSpecialty("Gynecologist");
      } else if (initialQuery.toLowerCase().includes("child") || initialQuery.toLowerCase().includes("pedia")) {
        setSelectedSpecialty("Pediatrician");
      }
    }
  }, [initialQuery]);

  // Handle specialty recommendations auto-population based on searchQuery
  useEffect(() => {
    const q = searchQuery.toLowerCase();
    if (q.includes("heart") || q.includes("chest pain") || q.includes("cardi")) {
      setSelectedSpecialty("Cardiologist");
    } else if (q.includes("skin") || q.includes("rash") || q.includes("allergy") || q.includes("derm")) {
      setSelectedSpecialty("Dermatologist");
    } else if (q.includes("pregnant") || q.includes("gyn")) {
      setSelectedSpecialty("Gynecologist");
    } else if (q.includes("child") || q.includes("fever") || q.includes("pedi")) {
      setSelectedSpecialty("Pediatrician");
    }
  }, [searchQuery]);

  // Filter hospitals
  const filteredHospitals = MOCK_HOSPITALS.filter((h) => {
    const matchesSearch = h.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      h.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      h.specialties.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesSpecialty = selectedSpecialty === "All" || h.specialties.includes(selectedSpecialty);
    const matchesType = selectedType === "All" || h.type === selectedType;
    const matchesFee = h.consultationFee <= maxFee;
    const matchesRating = h.rating >= minRating;

    return matchesSearch && matchesSpecialty && matchesType && matchesFee && matchesRating;
  });

  // Select doctors based on specialty
  const getDoctorList = (specialties: string[]) => {
    if (specialties.includes("Cardiologist")) {
      return ["Dr. Allen Vance, FACC", "Dr. Sarah Jenkins, PhD"];
    }
    if (specialties.includes("Dermatologist")) {
      return ["Dr. Chloe Ross, MD", "Dr. Julian Sterling, MD"];
    }
    if (specialties.includes("Gynecologist")) {
      return ["Dr. Fiona Vance, DGO", "Dr. Amanda Albright, MD"];
    }
    if (specialties.includes("Pediatrician")) {
      return ["Dr. Robert Patel, MD", "Dr. Emily Taylor, Board Certified"];
    }
    return ["Dr. Lisa Chang, MD (General Practitioner)", "Dr. Marcus Brody, MD (Emergency Head)"];
  };

  const handleBookAppointment = () => {
    if (!selectedHospital || !doctorName || !bookingDate || !bookingTime) return;

    const newBooking: Appointment = {
      id: "book_" + Math.random().toString(36).substr(2, 9),
      hospitalName: selectedHospital.name,
      doctorName,
      specialty: selectedHospital.specialties[0],
      date: bookingDate,
      time: bookingTime,
      status: "Confirmed"
    };

    onAddBooking(newBooking);
    setBookingSuccess(true);
    setTimeout(() => {
      setBookingSuccess(false);
      setShowBookingModal(false);
      setDoctorName("");
      setBookingDate("");
      setBookingTime("");
    }, 1800);
  };

  // Google Maps Platform Integration Setup
  const GOOGLE_MAPS_API_KEY =
    process.env.GOOGLE_MAPS_PLATFORM_KEY ||
    (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
    (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
    "";
  
  const hasValidMapKey = Boolean(GOOGLE_MAPS_API_KEY) && GOOGLE_MAPS_API_KEY !== "YOUR_API_KEY" && GOOGLE_MAPS_API_KEY !== "";

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-y-auto px-4 py-5" id="hospital_finder_container">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base font-bold text-slate-800">Nearby Hospital Finder</h2>
          <p className="text-[10px] text-slate-400 font-medium">Locate clinics & book verified doctors</p>
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`p-2 rounded-lg border transition ${
            showFilters ? "bg-blue-50 text-blue-600 border-blue-200" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
          }`}
        >
          <Filter size={16} />
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative mb-3">
        <Search size={16} className="absolute left-3 top-3 text-slate-400" />
        <input
          type="text"
          placeholder="Search disease, specialist, or hospital name..."
          className="w-full bg-white border border-slate-200 rounded-xl py-2.5 pl-10 pr-4 text-xs text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 shadow-sm"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Collapsible Filters */}
      {showFilters && (
        <div className="bg-white rounded-xl p-3 border border-slate-100 shadow-sm mb-3 space-y-3 animate-fadeIn">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Specialist Specialty</span>
            <div className="flex flex-wrap gap-1.5">
              {["All", "Cardiologist", "Dermatologist", "Gynecologist", "Pediatrician", "Emergency"].map((spec) => (
                <button
                  key={spec}
                  onClick={() => setSelectedSpecialty(spec)}
                  className={`text-[10px] font-medium px-2 py-0.5 rounded-full border transition ${
                    selectedSpecialty === spec
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {spec}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-50">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Type</span>
              <div className="flex gap-1.5">
                {["All", "Private", "Government"].map((type) => (
                  <button
                    key={type}
                    onClick={() => setSelectedType(type)}
                    className={`text-[10px] font-medium px-2 py-0.5 rounded-full border transition ${
                      selectedType === type
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Max Consultation Fee (${maxFee})</span>
              <input
                type="range"
                min="30"
                max="200"
                step="10"
                value={maxFee}
                onChange={(e) => setMaxFee(Number(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>
          </div>
        </div>
      )}

      {/* MAP VIEW CONTAINER */}
      <div className="h-44 w-full rounded-xl overflow-hidden relative shadow-inner mb-4 border border-slate-200 bg-slate-100" id="maps_stage">
        {hasValidMapKey ? (
          <APIProvider apiKey={GOOGLE_MAPS_API_KEY} version="weekly">
            <Map
              defaultCenter={selectedHospital ? selectedHospital.location : { lat: 37.7749, lng: -122.4194 }}
              defaultZoom={13}
              mapId="HEALTH_CONNECT_MAP"
              internalUsageAttributionIds={["gmp_mcp_codeassist_v1_aistudio"]}
              style={{ width: "100%", height: "100%" }}
            >
              {filteredHospitals.map((hosp) => (
                <AdvancedMarker
                  key={hosp.id}
                  position={hosp.location}
                  onClick={() => setSelectedHospital(hosp)}
                >
                  <Pin
                    background={selectedHospital?.id === hosp.id ? "#dc2626" : "#2563eb"}
                    glyphColor="#fff"
                    scale={selectedHospital?.id === hosp.id ? 1.2 : 1.0}
                  />
                </AdvancedMarker>
              ))}
            </Map>
          </APIProvider>
        ) : (
          /* Simulated High-Quality Vector Canvas Map with coordinates */
          <div className="w-full h-full relative bg-blue-50/40 flex flex-col items-center justify-center overflow-hidden">
            {/* Grid Map Styling lines */}
            <div className="absolute inset-0 bg-grid-slate-200 grid grid-cols-6 grid-rows-6 pointer-events-none opacity-40">
              {Array.from({ length: 36 }).map((_, i) => (
                <div key={i} className="border-r border-b border-blue-100"></div>
              ))}
            </div>

            {/* Simulated Hospital markers plotted on grid */}
            <div className="absolute inset-0 pointer-events-none">
              {filteredHospitals.map((h, i) => {
                // Calculate percentage offsets relative to centerlat: 37.7749 lng: -122.4194
                const topPct = 50 - (h.location.lat - 37.7749) * 1500;
                const leftPct = 50 + (h.location.lng - (-122.4194)) * 1500;

                return (
                  <button
                    key={h.id}
                    onClick={() => setSelectedHospital(h)}
                    style={{ top: `${Math.max(10, Math.min(85, topPct))}%`, left: `${Math.max(10, Math.min(85, leftPct))}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 p-1.5 rounded-full flex items-center justify-center transition-all cursor-pointer pointer-events-auto"
                  >
                    <div className={`p-1.5 rounded-full shadow-md flex items-center justify-center transition-all ${
                      selectedHospital?.id === h.id ? "bg-red-600 scale-125 ring-4 ring-red-100" : "bg-blue-600 hover:bg-blue-700"
                    }`}>
                      <MapPin size={12} className="text-white" />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* API Key missing notification banner */}
            <div className="absolute bottom-1 right-1 left-1 bg-white/95 backdrop-blur-sm p-1.5 rounded-lg border border-slate-100 shadow-md text-center max-w-[95%] mx-auto">
              <span className="text-[8px] font-bold text-slate-500 uppercase tracking-wider block">GMP Sandbox Mode Active</span>
              <p className="text-[7.5px] text-slate-400 mt-0.5 leading-normal">
                To load live satellite feeds, go to <b>Settings &gt; Secrets</b> and input <code>GOOGLE_MAPS_PLATFORM_KEY</code>.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Selected Hospital Panel */}
      {selectedHospital && (
        <div className="bg-white rounded-xl p-4 border border-blue-100 shadow-sm mb-4 space-y-3" id="hospital_card">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-1">
                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                  selectedHospital.type === "Private" ? "bg-blue-50 text-blue-600" : "bg-emerald-50 text-emerald-600"
                }`}>
                  {selectedHospital.type}
                </span>
                {selectedHospital.isVerified && (
                  <span className="flex items-center gap-0.5 text-[8px] font-bold bg-slate-50 text-slate-500 px-1 py-0.5 rounded">
                    <ShieldCheck size={9} className="text-emerald-500" /> Verified clinic
                  </span>
                )}
              </div>
              <h3 className="text-sm font-bold text-slate-800 mt-1">{selectedHospital.name}</h3>
              <p className="text-[10px] text-slate-400 font-medium">{selectedHospital.address}</p>
            </div>

            <div className="flex items-center gap-1 font-bold text-xs text-orange-500 bg-orange-50 px-2 py-0.5 rounded-full">
              <Star size={11} fill="currentColor" />
              {selectedHospital.rating}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 py-2 border-y border-slate-50 text-center">
            <div>
              <span className="text-[9px] text-slate-400 font-semibold uppercase block">Distance</span>
              <span className="text-xs font-bold text-slate-700 flex items-center justify-center gap-0.5 mt-0.5">
                <Navigation size={11} className="text-blue-500" />
                {selectedHospital.distanceKm} km
              </span>
            </div>
            <div>
              <span className="text-[9px] text-slate-400 font-semibold uppercase block">Travel Time</span>
              <span className="text-xs font-bold text-slate-700 flex items-center justify-center gap-0.5 mt-0.5">
                <Clock size={11} className="text-slate-500" />
                {selectedHospital.travelTimeMin} min
              </span>
            </div>
            <div>
              <span className="text-[9px] text-slate-400 font-semibold uppercase block">Consult Fee</span>
              <span className="text-xs font-bold text-slate-800 flex items-center justify-center gap-0.5 mt-0.5">
                <DollarSign size={11} className="text-emerald-600" />
                ${selectedHospital.consultationFee}
              </span>
            </div>
          </div>

          <div>
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Clinic Specialties</span>
            <div className="flex flex-wrap gap-1">
              {selectedHospital.specialties.map((s) => (
                <span key={s} className="bg-slate-50 text-slate-600 border border-slate-100 text-[10px] px-2 py-0.5 rounded-md font-semibold">
                  {s}
                </span>
              ))}
            </div>
          </div>

          {/* Book Button */}
          <button
            onClick={() => setShowBookingModal(true)}
            className="w-full bg-blue-600 text-white rounded-xl py-2.5 text-xs font-bold hover:bg-blue-700 transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Calendar size={14} />
            Book Verified Appointment
          </button>
        </div>
      )}

      {/* Hospital List */}
      <div className="space-y-2.5">
        <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Filtered Providers ({filteredHospitals.length})</h4>
        {filteredHospitals.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400 italic bg-white rounded-xl border">
            No clinics matched your filter terms.
          </div>
        ) : (
          filteredHospitals.map((hosp) => (
            <div
              key={hosp.id}
              onClick={() => setSelectedHospital(hosp)}
              className={`p-3 bg-white rounded-xl border hover:border-blue-400 hover:shadow-sm transition cursor-pointer flex justify-between items-center ${
                selectedHospital?.id === hosp.id ? "border-blue-500 ring-1 ring-blue-500" : "border-slate-100"
              }`}
            >
              <div>
                <span className="text-[9px] font-bold text-slate-400 block">{hosp.specialties.slice(0, 2).join(", ")}</span>
                <span className="text-xs font-bold text-slate-800 block mt-0.5">{hosp.name}</span>
                <span className="text-[9px] text-slate-400 font-medium block mt-0.5">{hosp.address}</span>
              </div>
              <div className="text-right">
                <span className="text-xs font-extrabold text-slate-700 block">{hosp.distanceKm} km</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">{hosp.travelTimeMin} min drive</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* BOOKING MODAL */}
      {showBookingModal && selectedHospital && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl animate-scaleUp">
            <div className="p-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm">Schedule Appointment</h3>
                <p className="text-[10px] text-blue-100">{selectedHospital.name}</p>
              </div>
              <button
                onClick={() => setShowBookingModal(false)}
                className="text-white hover:text-blue-100 font-bold text-sm"
              >
                Cancel
              </button>
            </div>

            <div className="p-5 space-y-4">
              {bookingSuccess ? (
                <div className="py-6 flex flex-col items-center justify-center text-center">
                  <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mb-3">
                    <Check size={24} />
                  </div>
                  <h4 className="font-bold text-sm text-slate-800">Booking Confirmed!</h4>
                  <p className="text-xs text-slate-400 mt-1">Check your health history dashboard.</p>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">1. Choose Speciality Practitioner</label>
                    <select
                      value={doctorName}
                      onChange={(e) => setDoctorName(e.target.value)}
                      required
                      className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2 focus:outline-none focus:border-blue-500 text-slate-800 font-semibold"
                    >
                      <option value="">Select Doctor...</option>
                      {getDoctorList(selectedHospital.specialties).map((doc) => (
                        <option key={doc} value={doc}>{doc}</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">2. Select Date</label>
                      <input
                        type="date"
                        required
                        value={bookingDate}
                        onChange={(e) => setBookingDate(e.target.value)}
                        className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2 focus:outline-none focus:border-blue-500 text-slate-800 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">3. Time Slot</label>
                      <select
                        value={bookingTime}
                        onChange={(e) => setBookingTime(e.target.value)}
                        required
                        className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2 focus:outline-none focus:border-blue-500 text-slate-800 font-semibold"
                      >
                        <option value="">Select Time...</option>
                        {["09:00 AM", "10:30 AM", "11:45 AM", "02:00 PM", "03:30 PM", "04:45 PM"].map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <button
                    onClick={handleBookAppointment}
                    disabled={!doctorName || !bookingDate || !bookingTime}
                    className="w-full mt-2 bg-blue-600 text-white rounded-xl py-2.5 text-xs font-bold hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    Confirm Clinical Reservation
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ShieldAlert,
  AlertTriangle,
  Clock,
  CheckCircle2,
  RotateCcw,
  Layers,
  Search,
  RefreshCw,
  ExternalLink,
  MapPin,
  ArrowLeft,
} from "lucide-react";
import CivicMap, { MapMarkerItem } from "@/components/CivicMap";
import { getPortalBySlug } from "@/lib/portals";
import { PortalIcon } from "@/components/PortalIcon";

export default function DepartmentPortalPage() {
  const params = useParams<{ department: string }>();
  const slug = typeof params?.department === "string" ? params.department : "";
  const portal = getPortalBySlug(slug);

  const [stats, setStats] = useState<any>({
    total: 0,
    open: 0,
    in_progress: 0,
    resolved: 0,
    reopened: 0,
    critical: 0,
    high: 0,
    sla_breached: 0,
  });

  const [complaints, setComplaints] = useState<any[]>([]);
  const [markers, setMarkers] = useState<MapMarkerItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [activeTab, setActiveTab] = useState<"table" | "map">("table");

  const loadData = useCallback(async () => {
    if (!portal) return;
    setLoading(true);
    const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "https://namma-ai.onrender.com/api";
    const deptId = portal.departmentId;

    try {
      const statsRes = await fetch(`${API_BASE}/dashboard/stats?department_id=${encodeURIComponent(deptId)}`);
      if (statsRes.ok) setStats(await statsRes.json());

      let url = `${API_BASE}/complaints?limit=100&department_id=${encodeURIComponent(deptId)}`;
      if (statusFilter) url += `&status=${encodeURIComponent(statusFilter)}`;
      if (priorityFilter) url += `&priority=${encodeURIComponent(priorityFilter)}`;
      if (search) url += `&search=${encodeURIComponent(search)}`;

      const compRes = await fetch(url);
      if (compRes.ok) {
        const compData = await compRes.json();
        setComplaints(compData.items || []);
      }

      const markerRes = await fetch(`${API_BASE}/location/markers?department_id=${encodeURIComponent(deptId)}`);
      if (markerRes.ok) setMarkers(await markerRes.json());
    } catch (e) {
      console.error("Portal fetch error:", e);
    } finally {
      setLoading(false);
    }
  }, [portal, statusFilter, priorityFilter, search]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (!portal) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-2xl font-bold mb-2">Portal Not Found</h1>
        <p className="text-sm text-slate-400 mb-6">
          The requested department portal &quot;{slug}&quot; does not exist.
        </p>
        <Link
          href="/"
          className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  const getPriorityBadge = (prio: string) => {
    switch (prio) {
      case "CRITICAL":
        return "bg-rose-100 text-rose-800 border-rose-200";
      case "HIGH":
        return "bg-amber-100 text-amber-800 border-amber-200";
      case "MEDIUM":
        return "bg-blue-100 text-blue-800 border-blue-200";
      default:
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "RESOLVED":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "REOPENED":
      case "ESCALATED":
        return "bg-rose-50 text-rose-700 border-rose-200 animate-pulse";
      case "IN_PROGRESS":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "CITIZEN_VERIFICATION":
        return "bg-purple-50 text-purple-700 border-purple-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans">
      {/* Portal Header */}
      <header className={`${portal.headerBg} text-white border-b border-slate-800 sticky top-0 z-40`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <Link
              href="/"
              className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition"
              title="Back to Home"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className={`w-10 h-10 rounded-xl ${portal.accentBg} border ${portal.accentBorder} flex items-center justify-center ${portal.accentText}`}>
              <PortalIcon name={portal.iconName} className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-lg font-bold">{portal.title}</h1>
                <span className={`text-[10px] px-2 py-0.5 rounded ${portal.accentBg} ${portal.accentText} border ${portal.accentBorder} font-mono`}>
                  {portal.badge}
                </span>
              </div>
              <p className="text-xs text-slate-300">{portal.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={loadData}
              className="inline-flex items-center text-xs font-semibold px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-100 transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <Link
              href="/report"
              className={`text-xs font-semibold px-3 py-1.5 rounded-lg ${portal.buttonBg} text-white transition`}
            >
              + New Complaint
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* KPI Cards Row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 mb-1">
              <span className="text-xs font-medium uppercase tracking-wider">Total</span>
              <Layers className="w-4 h-4 text-slate-400" />
            </div>
            <div className="text-2xl font-bold text-slate-900">{stats.total}</div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 mb-1">
              <span className="text-xs font-medium uppercase tracking-wider">Open Queue</span>
              <Clock className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-2xl font-bold text-amber-600">{stats.open}</div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 mb-1">
              <span className="text-xs font-medium uppercase tracking-wider">Critical</span>
              <ShieldAlert className="w-4 h-4 text-rose-500" />
            </div>
            <div className="text-2xl font-bold text-rose-600">{stats.critical}</div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 mb-1">
              <span className="text-xs font-medium uppercase tracking-wider">SLA Overdue</span>
              <AlertTriangle className="w-4 h-4 text-orange-500" />
            </div>
            <div className="text-2xl font-bold text-orange-600">{stats.sla_breached}</div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 mb-1">
              <span className="text-xs font-medium uppercase tracking-wider">Resolved</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="text-2xl font-bold text-emerald-600">{stats.resolved}</div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 mb-1">
              <span className="text-xs font-medium uppercase tracking-wider">Reopened</span>
              <RotateCcw className="w-4 h-4 text-purple-500" />
            </div>
            <div className="text-2xl font-bold text-purple-600">{stats.reopened}</div>
          </div>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
          <div className="flex space-x-2">
            <button
              onClick={() => setActiveTab("table")}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
                activeTab === "table" ? "bg-slate-900 text-white shadow-sm" : "bg-white text-slate-600 hover:bg-slate-200"
              }`}
            >
              {portal.shortTitle} Cases ({complaints.length})
            </button>
            <button
              onClick={() => setActiveTab("map")}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center space-x-1.5 ${
                activeTab === "map" ? "bg-slate-900 text-white shadow-sm" : "bg-white text-slate-600 hover:bg-slate-200"
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Geospatial Map</span>
            </button>
          </div>
          <span className="text-xs font-medium text-slate-500 hidden sm:inline">
            Showing auto-routed cases for <strong className="text-slate-800">{portal.departmentId}</strong> only
          </span>
        </div>

        {/* Filters Bar */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder={`Search ${portal.shortTitle} cases by ID, keyword, address...`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && loadData()}
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-700 bg-white focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="REPORTED">REPORTED</option>
            <option value="ASSIGNED">ASSIGNED</option>
            <option value="IN_PROGRESS">IN_PROGRESS</option>
            <option value="RESOLUTION_SUBMITTED">RESOLUTION_SUBMITTED</option>
            <option value="CITIZEN_VERIFICATION">CITIZEN_VERIFICATION</option>
            <option value="RESOLVED">RESOLVED</option>
            <option value="REOPENED">REOPENED</option>
            <option value="ESCALATED">ESCALATED</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-700 bg-white focus:outline-none"
          >
            <option value="">All Priorities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
        </div>

        {/* TAB 1: CASES TABLE */}
        {activeTab === "table" && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Case ID</th>
                    <th className="py-3 px-4">Category & Summary</th>
                    <th className="py-3 px-4">Location</th>
                    <th className="py-3 px-4">Priority</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">SLA Deadline</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {complaints.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400">
                        No complaints routed to {portal.shortTitle} yet.
                      </td>
                    </tr>
                  ) : (
                    complaints.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-50/80 transition">
                        <td className="py-3 px-4 font-mono font-bold text-slate-800 whitespace-nowrap">
                          {c.id}
                          <div className="text-[10px] font-normal text-slate-400">{c.channel}</div>
                        </td>
                        <td className="py-3 px-4 max-w-xs">
                          <span className="font-bold text-slate-800 block">{c.category}</span>
                          <span className="text-slate-600 line-clamp-1">
                            {c.ai_summary || c.raw_description}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-600 max-w-[180px]">
                          <span className="line-clamp-1">{c.location_text || c.landmark || "Bengaluru"}</span>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getPriorityBadge(c.priority)}`}>
                            {c.priority} ({c.priority_score})
                          </span>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(c.status)}`}>
                            {c.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                          {c.sla_deadline ? new Date(c.sla_deadline).toLocaleDateString() : "N/A"}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <Link
                            href={`/dashboard/${c.id}`}
                            className="inline-flex items-center px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-white font-semibold transition"
                          >
                            <span>Manage</span>
                            <ExternalLink className="w-3 h-3 ml-1" />
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: GEOSPATIAL MAP */}
        {activeTab === "map" && (
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center space-x-2">
              <MapPin className="w-4 h-4 text-emerald-600" />
              <span>{portal.shortTitle} Incident Map</span>
            </h3>
            <CivicMap markers={markers} />
          </div>
        )}
      </main>
    </div>
  );
}

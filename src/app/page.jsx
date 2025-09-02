import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import useUser from "@/utils/useUser";
import {
  Flame,
  Home,
  TrendingUp,
  CreditCard,
  ArrowUpDown,
  Mail,
  Heart,
  User,
  AlertCircle,
  Bell,
  Settings,
  Plus,
  MoreHorizontal,
  LogOut,
  Search,
  ChevronDown,
  Menu,
  X,
  Loader2,
  FolderOpen,
  Receipt,
  Calendar,
  DollarSign,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [showCreateProject, setShowCreateProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectDescription, setNewProjectDescription] = useState("");

  const { data: user, loading: userLoading } = useUser();
  const queryClient = useQueryClient();

  // Fetch projects
  const { data: projects = [], isLoading: projectsLoading } = useQuery({
    queryKey: ["projects"],
    queryFn: async () => {
      const response = await fetch("/api/projects");
      if (!response.ok) {
        throw new Error("Failed to fetch projects");
      }
      return response.json();
    },
    enabled: !!user,
  });

  // Fetch dashboard data for selected project
  const { data: dashboardData, isLoading: dashboardLoading } = useQuery({
    queryKey: ["project-dashboard", selectedProject?.id],
    queryFn: async () => {
      const response = await fetch(
        `/api/projects/${selectedProject.id}/dashboard`,
      );
      if (!response.ok) {
        throw new Error("Failed to fetch dashboard data");
      }
      return response.json();
    },
    enabled: !!selectedProject,
  });

  // Create project mutation
  const createProjectMutation = useMutation({
    mutationFn: async ({ name, description }) => {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description }),
      });
      if (!response.ok) {
        throw new Error("Failed to create project");
      }
      return response.json();
    },
    onSuccess: (newProject) => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      setSelectedProject(newProject);
      setShowCreateProject(false);
      setNewProjectName("");
      setNewProjectDescription("");
    },
  });

  const handleCreateProject = () => {
    if (newProjectName.trim()) {
      createProjectMutation.mutate({
        name: newProjectName.trim(),
        description: newProjectDescription.trim(),
      });
    }
  };

  // Set first project as selected when projects load
  useEffect(() => {
    if (projects.length > 0 && !selectedProject) {
      setSelectedProject(projects[0]);
    }
  }, [projects, selectedProject]);

  const navigationItems = [
    { icon: Home, label: "Dashboard", active: true },
    { icon: FolderOpen, label: "Projects", active: false },
    { icon: Receipt, label: "Entries", active: false },
    { icon: TrendingUp, label: "Analytics", active: false },
    { icon: User, label: "Profile", active: false },
  ];

  if (userLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#121212] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#7E8693] dark:text-[#9CA3AF]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#121212] flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-[800] text-[#141518] dark:text-[#E1E1E1] mb-4">
            Please Sign In
          </h1>
          <a
            href="/account/signin"
            className="px-6 py-3 bg-[#141518] dark:bg-[#E1E1E1] text-white dark:text-[#141518] rounded-lg font-[600] hover:bg-[#2a2b2f] dark:hover:bg-[#D1D1D1] transition-colors"
          >
            Sign In
          </a>
        </div>
      </div>
    );
  }

  // Check if user needs to complete onboarding
  if (user && !user.username) {
    window.location.href = "/onboarding";
    return (
      <div className="min-h-screen bg-white dark:bg-[#121212] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#7E8693] dark:text-[#9CA3AF]" />
      </div>
    );
  }

  const overviewData = dashboardData
    ? [
        {
          icon: TrendingUp,
          title: "Total Balance",
          amount: `$${parseFloat(dashboardData.summary.balance || 0).toFixed(2)}`,
          trend: "+0.0%",
          color: "bg-[#BFF2F9]",
        },
        {
          icon: CreditCard,
          title: "Total Expenses",
          amount: `$${parseFloat(dashboardData.summary.total_expenses || 0).toFixed(2)}`,
          trend: "-0.0%",
          color: "bg-[#E9D2FF]",
        },
        {
          icon: ArrowUpDown,
          title: "Total Income",
          amount: `$${parseFloat(dashboardData.summary.total_income || 0).toFixed(2)}`,
          trend: "+0.0%",
          color: "bg-[#B8E4DB]",
        },
        {
          icon: Calendar,
          title: "Recent Entries",
          amount: `${dashboardData.recent_entries?.length || 0}`,
          trend: "Last 10",
          color: "bg-[#C4F6C8]",
        },
      ]
    : [];

  // Generate chart data from recent entries
  const chartData = dashboardData?.recent_entries
    ? dashboardData.recent_entries
        .slice(0, 7)
        .reverse()
        .map((entry, index) => ({
          name: new Date(entry.date_time).toLocaleDateString("en-US", {
            weekday: "short",
          }),
          income: entry.category === "income" ? parseFloat(entry.amount) : 0,
          expense: entry.category === "expense" ? parseFloat(entry.amount) : 0,
        }))
    : [];

  return (
    <div className="min-h-screen bg-white dark:bg-[#121212] font-['Nanum_Gothic'] text-[#141518] dark:text-[#E1E1E1]">
      <link
        href="https://fonts.googleapis.com/css2?family=Nanum+Gothic:wght@400;600;700;800&display=swap"
        rel="stylesheet"
      />

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed left-0 top-0 h-full w-64 bg-white dark:bg-[#1E1E1E] border-r border-[#EFEFEF] dark:border-[#2A2A2A] z-50 transform transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        {/* Logo */}
        <div className="p-4 lg:p-6">
          <div className="flex items-center space-x-3">
            <Flame className="w-6 h-6 lg:w-8 lg:h-8 text-[#141518] dark:text-[#E1E1E1]" />
            <span className="text-lg lg:text-xl font-[800] text-[#141518] dark:text-[#E1E1E1]">
              Ledger
            </span>
          </div>
        </div>

        {/* User Panel */}
        <div className="p-4 lg:p-6 text-center">
          <div className="w-16 h-16 lg:w-20 lg:h-20 rounded-full mx-auto mb-2 lg:mb-3 bg-gradient-to-r from-[#BFF2F9] to-[#E6FBFE] flex items-center justify-center">
            <User className="w-8 h-8 lg:w-10 lg:h-10 text-[#141518]" />
          </div>
          <p className="text-xs text-[#7E8693] dark:text-[#9CA3AF] mb-1">
            Welcome Back,
          </p>
          <h3 className="text-sm lg:text-base font-[700] text-[#141518] dark:text-[#E1E1E1]">
            {user.username || user.email}
          </h3>
        </div>

        {/* Project Selector */}
        <div className="p-3 lg:p-4">
          <label className="block text-xs font-[600] text-[#7E8693] dark:text-[#9CA3AF] mb-2">
            Current Project
          </label>
          {projectsLoading ? (
            <div className="h-10 bg-[#F7F7F7] dark:bg-[#262626] rounded-lg animate-pulse"></div>
          ) : (
            <select
              value={selectedProject?.id || ""}
              onChange={(e) => {
                const project = projects.find(
                  (p) => p.id === parseInt(e.target.value),
                );
                setSelectedProject(project);
              }}
              className="w-full px-3 py-2 rounded-lg border border-[#DADADA] dark:border-[#404040] bg-white dark:bg-[#1E1E1E] text-[#141518] dark:text-[#E1E1E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#006ECF] dark:focus:ring-[#4A9EFF]"
            >
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          )}
          <button
            onClick={() => setShowCreateProject(true)}
            className="w-full mt-2 px-3 py-2 border border-dashed border-[#DADADA] dark:border-[#404040] rounded-lg text-xs font-[600] text-[#7E8693] dark:text-[#9CA3AF] hover:bg-[#F7F7F7] dark:hover:bg-[#262626] transition-colors flex items-center justify-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>New Project</span>
          </button>
        </div>

        {/* Navigation */}
        <nav className="p-3 lg:p-4 flex-1">
          <ul className="space-y-1 lg:space-y-2">
            {navigationItems.map((item, index) => (
              <li key={index}>
                <a
                  href="#"
                  className={`flex items-center space-x-3 px-3 lg:px-4 py-2 lg:py-3 rounded-full transition-all duration-150 hover:translate-x-1 hover:text-[#141518] dark:hover:text-[#E1E1E1] focus:outline-none focus:ring-2 focus:ring-[#DADADA] dark:focus:ring-[#404040] active:translate-x-1 active:scale-95 ${
                    item.active
                      ? "bg-[#F7F7F7] dark:bg-[#262626] text-[#141518] dark:text-[#E1E1E1]"
                      : "text-[#7E8693] dark:text-[#9CA3AF] hover:bg-[#F7F7F7] dark:hover:bg-[#262626] active:bg-[#EFEFEF] dark:active:bg-[#2A2A2A]"
                  }`}
                >
                  <item.icon className="w-4 h-4 lg:w-5 lg:h-5" />
                  <span className="text-xs lg:text-sm font-[400]">
                    {item.label}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Logout */}
        <div className="p-3 lg:p-4">
          <a
            href="/account/logout"
            className="flex items-center space-x-3 px-3 lg:px-4 py-2 lg:py-3 rounded-full text-[#7E8693] dark:text-[#9CA3AF] hover:bg-[#F7F7F7] dark:hover:bg-[#262626] hover:text-[#141518] dark:hover:text-[#E1E1E1] active:bg-[#EFEFEF] dark:active:bg-[#2A2A2A] active:translate-x-1 active:scale-95 transition-all duration-150 hover:translate-x-1 focus:outline-none focus:ring-2 focus:ring-[#DADADA] dark:focus:ring-[#404040]"
          >
            <LogOut className="w-4 h-4 lg:w-5 lg:h-5" />
            <span className="text-xs lg:text-sm font-[400]">Logout</span>
          </a>
        </div>
      </div>

      {/* Main Content */}
      <div className="lg:ml-64">
        {/* Top Bar */}
        <div className="flex items-center justify-between p-4 lg:p-8 border-b border-[#EFEFEF] dark:border-[#2A2A2A]">
          <div className="flex items-center space-x-2 lg:space-x-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-full hover:bg-[#F7F7F7] dark:hover:bg-[#262626] transition-colors"
            >
              <Menu className="w-5 h-5 lg:w-6 lg:h-6 text-[#7E8693] dark:text-[#9CA3AF]" />
            </button>
            <div>
              <h1 className="text-xl lg:text-3xl font-[800] text-[#141518] dark:text-[#E1E1E1]">
                Dashboard
              </h1>
              {selectedProject && (
                <p className="text-sm text-[#7E8693] dark:text-[#9CA3AF]">
                  {selectedProject.name}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-2 lg:space-x-4">
            <button className="w-8 h-8 lg:w-10 lg:h-10 rounded-full border border-[#DADADA] dark:border-[#404040] bg-white dark:bg-[#1E1E1E] flex items-center justify-center hover:bg-[#F7F7F7] dark:hover:bg-[#262626] transition-colors">
              <Search className="w-4 h-4 lg:w-5 lg:h-5 text-[#7E8693] dark:text-[#9CA3AF]" />
            </button>
            <button className="w-8 h-8 lg:w-10 lg:h-10 rounded-full border border-[#DADADA] dark:border-[#404040] bg-white dark:bg-[#1E1E1E] flex items-center justify-center hover:bg-[#F7F7F7] dark:hover:bg-[#262626] transition-colors">
              <Bell className="w-4 h-4 lg:w-5 lg:h-5 text-[#7E8693] dark:text-[#9CA3AF]" />
            </button>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="p-4 lg:p-8 space-y-6 lg:space-y-0 lg:flex lg:space-x-8">
          {/* Left Column */}
          <div className="lg:w-2/3 space-y-6 lg:space-y-8">
            {/* Overview Cards */}
            <div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
                {dashboardLoading ? (
                  <>
                    {[1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-[#EFEFEF] dark:border-[#2A2A2A] p-4 lg:p-6 animate-pulse"
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div className="w-12 h-12 bg-[#F7F7F7] dark:bg-[#262626] rounded-full"></div>
                          <div className="w-8 h-4 bg-[#F7F7F7] dark:bg-[#262626] rounded"></div>
                        </div>
                        <div className="w-24 h-8 bg-[#F7F7F7] dark:bg-[#262626] rounded mb-2"></div>
                        <div className="w-16 h-4 bg-[#F7F7F7] dark:bg-[#262626] rounded"></div>
                      </div>
                    ))}
                  </>
                ) : overviewData.length === 0 ? (
                  <div className="col-span-full text-center py-8 lg:py-12">
                    <div className="w-12 h-12 lg:w-16 lg:h-16 bg-[#F7F7F7] dark:bg-[#262626] rounded-full flex items-center justify-center mx-auto mb-3 lg:mb-4">
                      <TrendingUp className="w-6 h-6 lg:w-8 lg:h-8 text-[#7E8693] dark:text-[#9CA3AF]" />
                    </div>
                    <h3 className="text-base lg:text-lg font-[700] text-[#141518] dark:text-[#E1E1E1] mb-2">
                      No data available
                    </h3>
                    <p className="text-xs lg:text-sm text-[#7E8693] dark:text-[#9CA3AF]">
                      Select a project to view financial data
                    </p>
                  </div>
                ) : (
                  overviewData.map((card, index) => (
                    <div
                      key={index}
                      className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-[#EFEFEF] dark:border-[#2A2A2A] p-4 lg:p-6"
                    >
                      <div className="flex items-start justify-between mb-3 lg:mb-4">
                        <div
                          className={`w-10 h-10 lg:w-12 lg:h-12 rounded-full ${card.color} flex items-center justify-center`}
                        >
                          <card.icon className="w-5 h-5 lg:w-6 lg:h-6 text-[#141518]" />
                        </div>
                        <div className="text-right">
                          <div className="text-xs font-[400] text-[#141518] dark:text-[#E1E1E1] opacity-80">
                            {card.trend}
                          </div>
                        </div>
                      </div>
                      <div className="text-lg lg:text-2xl font-[700] text-[#141518] dark:text-[#E1E1E1] mb-1 lg:mb-2 tabular-nums">
                        {card.amount}
                      </div>
                      <div className="text-xs lg:text-sm text-[#7E8693] dark:text-[#9CA3AF] font-[400]">
                        {card.title}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Income & Expense Chart */}
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 lg:mb-6 space-y-3 sm:space-y-0">
                <h2 className="text-lg lg:text-xl font-[700] text-[#141518] dark:text-[#E1E1E1]">
                  Recent Activity
                </h2>
              </div>
              <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-[#EFEFEF] dark:border-[#2A2A2A] p-4 lg:p-6 h-64 lg:h-80">
                {dashboardLoading || !chartData.length ? (
                  <div className="flex items-center justify-center h-full">
                    {dashboardLoading ? (
                      <Loader2 className="w-6 h-6 lg:w-8 lg:h-8 animate-spin text-[#7E8693] dark:text-[#9CA3AF]" />
                    ) : (
                      <div className="text-center">
                        <TrendingUp className="w-8 h-8 text-[#7E8693] dark:text-[#9CA3AF] mx-auto mb-2" />
                        <p className="text-sm text-[#7E8693] dark:text-[#9CA3AF]">
                          No recent activity
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#EFEFEF"
                        className="dark:stroke-[#404040]"
                      />
                      <XAxis
                        dataKey="name"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 12, fill: "currentColor" }}
                        className="text-[#7E8693] dark:text-[#9CA3AF]"
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 12, fill: "currentColor" }}
                        className="text-[#7E8693] dark:text-[#9CA3AF]"
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--tooltip-bg)",
                          border: "1px solid var(--tooltip-border)",
                          borderRadius: "8px",
                          color: "var(--tooltip-text)",
                        }}
                        className="[--tooltip-bg:white] dark:[--tooltip-bg:#1E1E1E] [--tooltip-border:#EFEFEF] dark:[--tooltip-border:#404040] [--tooltip-text:#141518] dark:[--tooltip-text:#E1E1E1]"
                      />
                      <Line
                        type="monotone"
                        dataKey="income"
                        stroke="#B8E4DB"
                        strokeWidth={2}
                        dot={{ fill: "#B8E4DB", strokeWidth: 2, r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="expense"
                        stroke="#E9D2FF"
                        strokeWidth={2}
                        dot={{ fill: "#E9D2FF", strokeWidth: 2, r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Recent Transactions */}
          <div className="lg:w-1/3">
            <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-[#EFEFEF] dark:border-[#2A2A2A] p-4 lg:p-6">
              <div className="flex items-center justify-between mb-4 lg:mb-6">
                <h2 className="text-lg lg:text-xl font-[700] text-[#141518] dark:text-[#E1E1E1]">
                  Recent Entries
                </h2>
                <button className="px-3 lg:px-4 py-1.5 lg:py-2 rounded-full border border-[#DADADA] dark:border-[#404040] text-xs lg:text-sm font-[600] text-[#7E8693] dark:text-[#9CA3AF] hover:bg-[#F7F7F7] dark:hover:bg-[#262626] transition-colors">
                  View All
                </button>
              </div>

              {dashboardLoading ? (
                <div className="space-y-3 lg:space-y-4">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div
                      key={i}
                      className="flex items-center space-x-3 lg:space-x-4 p-2 animate-pulse"
                    >
                      <div className="w-8 h-8 lg:w-10 lg:h-10 bg-[#F7F7F7] dark:bg-[#262626] rounded-full"></div>
                      <div className="flex-1">
                        <div className="w-20 lg:w-24 h-3 lg:h-4 bg-[#F7F7F7] dark:bg-[#262626] rounded mb-1"></div>
                        <div className="w-12 lg:w-16 h-2 lg:h-3 bg-[#F7F7F7] dark:bg-[#262626] rounded"></div>
                      </div>
                      <div className="text-right">
                        <div className="w-12 lg:w-16 h-3 lg:h-4 bg-[#F7F7F7] dark:bg-[#262626] rounded mb-1"></div>
                        <div className="w-8 lg:w-12 h-2 lg:h-3 bg-[#F7F7F7] dark:bg-[#262626] rounded"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : !dashboardData?.recent_entries?.length ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-[#F7F7F7] dark:bg-[#262626] rounded-full flex items-center justify-center mx-auto mb-4">
                    <Receipt className="w-8 h-8 text-[#7E8693] dark:text-[#9CA3AF]" />
                  </div>
                  <h3 className="text-lg font-[700] text-[#141518] dark:text-[#E1E1E1] mb-2">
                    No entries yet
                  </h3>
                  <p className="text-sm text-[#7E8693] dark:text-[#9CA3AF] mb-4">
                    Start tracking your finances by adding entries
                  </p>
                  <button className="px-4 py-2 bg-[#141518] dark:bg-[#E1E1E1] text-white dark:text-[#141518] rounded-full text-sm font-[600] hover:bg-[#2a2b2f] dark:hover:bg-[#D1D1D1] transition-colors">
                    Add Entry
                  </button>
                </div>
              ) : (
                <div className="space-y-2 lg:space-y-4 max-h-72 lg:max-h-96 overflow-y-auto">
                  {dashboardData.recent_entries.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center space-x-3 lg:space-x-4 p-2 rounded-lg hover:bg-[#F7F7F7] dark:hover:bg-[#262626] cursor-pointer transition-colors"
                    >
                      <div
                        className={`w-8 h-8 lg:w-10 lg:h-10 rounded-full flex items-center justify-center ${
                          entry.category === "income"
                            ? "bg-[#B8E4DB]"
                            : "bg-[#E9D2FF]"
                        }`}
                      >
                        {entry.category === "income" ? (
                          <ArrowUpDown className="w-4 h-4 lg:w-5 lg:h-5 text-[#141518]" />
                        ) : (
                          <DollarSign className="w-4 h-4 lg:w-5 lg:h-5 text-[#141518]" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm lg:text-base font-[700] text-[#141518] dark:text-[#E1E1E1] truncate">
                          {entry.description}
                        </div>
                        <div className="text-xs text-[#7E8693] dark:text-[#9CA3AF] truncate">
                          {entry.category} •{" "}
                          {entry.tags?.join(", ") || "No tags"}
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div
                          className={`text-sm lg:text-base font-[700] tabular-nums ${
                            entry.category === "expense"
                              ? "text-[#EB5757] dark:text-[#FF7A7A]"
                              : "text-[#27AE60] dark:text-[#4ADB8A]"
                          }`}
                        >
                          {entry.category === "expense" ? "-" : "+"}$
                          {parseFloat(entry.amount).toFixed(2)}
                        </div>
                        <div className="text-xs text-[#7E8693] dark:text-[#9CA3AF]">
                          {new Date(entry.date_time).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Create Project Modal */}
      {showCreateProject && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-[#EFEFEF] dark:border-[#2A2A2A] p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-[700] text-[#141518] dark:text-[#E1E1E1]">
                Create New Project
              </h3>
              <button
                onClick={() => setShowCreateProject(false)}
                className="text-[#7E8693] dark:text-[#9CA3AF] hover:text-[#141518] dark:hover:text-[#E1E1E1]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-[600] text-[#141518] dark:text-[#E1E1E1] mb-2">
                  Project Name
                </label>
                <input
                  type="text"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="Enter project name"
                  className="w-full px-3 py-2 border border-[#DADADA] dark:border-[#404040] rounded-lg bg-white dark:bg-[#1E1E1E] text-[#141518] dark:text-[#E1E1E1] placeholder-[#7E8693] dark:placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#006ECF] dark:focus:ring-[#4A9EFF] text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-[600] text-[#141518] dark:text-[#E1E1E1] mb-2">
                  Description (Optional)
                </label>
                <textarea
                  value={newProjectDescription}
                  onChange={(e) => setNewProjectDescription(e.target.value)}
                  placeholder="Enter project description"
                  rows={3}
                  className="w-full px-3 py-2 border border-[#DADADA] dark:border-[#404040] rounded-lg bg-white dark:bg-[#1E1E1E] text-[#141518] dark:text-[#E1E1E1] placeholder-[#7E8693] dark:placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#006ECF] dark:focus:ring-[#4A9EFF] text-sm resize-none"
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => setShowCreateProject(false)}
                  className="flex-1 px-4 py-2 border border-[#DADADA] dark:border-[#404040] rounded-lg text-sm font-[600] text-[#7E8693] dark:text-[#9CA3AF] hover:bg-[#F7F7F7] dark:hover:bg-[#262626] transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateProject}
                  disabled={
                    !newProjectName.trim() || createProjectMutation.isLoading
                  }
                  className="flex-1 px-4 py-2 bg-[#141518] dark:bg-[#E1E1E1] text-white dark:text-[#141518] rounded-lg text-sm font-[600] hover:bg-[#2a2b2f] dark:hover:bg-[#D1D1D1] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {createProjectMutation.isLoading
                    ? "Creating..."
                    : "Create Project"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

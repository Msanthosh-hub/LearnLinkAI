import {
  Home,
  BookOpen,
  Languages,
  Mic,
  FileText,
  Library,
  GraduationCap,
  ChartNoAxesColumnIncreasing,
  BarChart3,
  Settings,
  History,
} from "lucide-react";

import { NavLink } from "react-router-dom";

const menuItems = [
  { name: "Home", path: "/", icon: Home },
  { name: "Translate", path: "/translate", icon: Languages },
  { name: "Voice Bridge", path: "/voice", icon: Mic },
  { name: "Lessons", path: "/lessons", icon: BookOpen },  
  { name: "Worksheets", path: "/worksheets", icon: FileText },
  { name: "Flashcards", path: "/flashcards", icon: Library },
  { name: "Learning Library", path: "/library", icon: GraduationCap },
  { name: "Translation History", path: "/history", icon: History },
  { name: "Student Progress", path: "/students", icon: ChartNoAxesColumnIncreasing },
  {
  name: "Learning Reports",
  path: "/reports",
  icon: BarChart3,
},
];

export default function Sidebar() {
  return (
    <aside className="sidebar">

      <div className="brand">
        <div className="brand-logo">L</div>

        <div>
          <h2>LEARNLINK</h2>
          <span>Mother Tongue Learning</span>
        </div>
      </div>

      <div className="sidebar-label">
        LEARNING MENU
      </div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `nav-item ${isActive ? "active" : ""}`
              }
            >
              <Icon size={20} strokeWidth={1.8} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

    <NavLink
  to="/settings"
  className={({ isActive }) =>
    `sidebar-bottom ${isActive ? "active" : ""}`
  }
>
  <Settings size={19} />
  <span>Settings</span>
</NavLink>

    </aside>
  );
}
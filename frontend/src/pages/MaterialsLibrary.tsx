import {
  getAllMaterials,
  deleteMaterial
} from "../service/materialService";

import { useEffect, useState } from "react";
import {
  BookOpen,
  FileText,
  Trash2,
  RefreshCw,
  Calendar,
  FolderOpen
} from "lucide-react";

// import {
//   getAllMaterials,
//   deleteMaterial
// } from "../service/materialService";

import type { LearningMaterial } from "../database/db";

function MaterialsLibrary() {
  const [materials, setMaterials] = useState<LearningMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "worksheet" | "flashcard">("all");

  const loadMaterials = async () => {
    try {
      setLoading(true);
      const data = await getAllMaterials();
      setMaterials(data);
    } catch (error) {
      console.error("Unable to load materials:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMaterials();
  }, []);

  const handleDelete = async (id?: number) => {
    if (id === undefined) return;

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this material?"
    );

    if (!confirmDelete) return;

    try {
      await deleteMaterial(id);
      await loadMaterials();
    } catch (error) {
      console.error("Delete failed:", error);
      alert("Unable to delete material.");
    }
  };

  const filteredMaterials = materials.filter((material) => {
    if (filter === "all") return true;
    return material.type === filter;
  });

  return (
    <div className="page-container">

      <div className="page-header">
        <div>
          <p className="eyebrow">TEACHING RESOURCES</p>
          <h1>Materials Library</h1>
          <p>Manage your saved worksheets and flashcards.</p>
        </div>

        <button
          className="toolbar-button"
          onClick={loadMaterials}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="library-stats">
        <div className="library-stat-card">
          <FolderOpen size={25} />
          <div>
            <h2>{materials.length}</h2>
            <p>Total Materials</p>
          </div>
        </div>

        <div className="library-stat-card">
          <FileText size={25} />
          <div>
            <h2>
              {materials.filter((m) => m.type === "worksheet").length}
            </h2>
            <p>Worksheets</p>
          </div>
        </div>

        <div className="library-stat-card">
          <BookOpen size={25} />
          <div>
            <h2>
              {materials.filter((m) => m.type === "flashcard").length}
            </h2>
            <p>Flashcards</p>
          </div>
        </div>
      </div>

      <div className="library-filter">
        <button
          className={filter === "all" ? "active" : ""}
          onClick={() => setFilter("all")}
        >
          All Materials
        </button>

        <button
          className={filter === "worksheet" ? "active" : ""}
          onClick={() => setFilter("worksheet")}
        >
          Worksheets
        </button>

        <button
          className={filter === "flashcard" ? "active" : ""}
          onClick={() => setFilter("flashcard")}
        >
          Flashcards
        </button>
      </div>

      {loading ? (
        <div className="library-empty">
          Loading materials...
        </div>
      ) : filteredMaterials.length === 0 ? (
        <div className="library-empty">
          <FolderOpen size={45} />
          <h3>No materials found</h3>
          <p>Save a worksheet or flashcard to see it here.</p>
        </div>
      ) : (
        <div className="library-grid">
          {filteredMaterials.map((material) => (
            <div className="library-card" key={material.id}>

              <div className="library-card-top">
                {material.type === "worksheet" ? (
                  <FileText size={25} />
                ) : (
                  <BookOpen size={25} />
                )}

                <span className="material-badge">
                  {material.type}
                </span>
              </div>

              <h3>{material.title}</h3>

              <p className="material-outcome">
                Outcome ID: {material.outcomeId}
              </p>

              <p className="material-date">
                <Calendar size={15} />
                {new Date(material.createdAt).toLocaleDateString()}
              </p>

              <div className="library-card-footer">
                <span>
                  {material.content.length} Questions
                </span>

                <button
                  className="delete-material-button"
                  onClick={() => handleDelete(material.id)}
                  aria-label={`Delete ${material.title}`}
                >
                  <Trash2 size={17} />
                </button>
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
}

export default MaterialsLibrary;
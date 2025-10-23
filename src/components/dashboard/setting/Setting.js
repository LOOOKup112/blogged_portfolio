import { Edit2, ExternalLink, Trash2, Plus } from "react-feather";
import Tippy from "@tippyjs/react";
import "tippy.js/dist/tippy.css";
import './Setting.css'
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { useEffect, useRef, useState } from "react";
import { createSetting, deleteSetting, getAllSettings, updateSetting } from "../../../utils/setting";
import { completeFileLink } from "../../../utils/file";
import { useNavigate } from "react-router-dom";

const toSlug = (str) =>
  str
    .normalize("NFKD") // handle accents
    .replace(/[\u0300-\u036f]/g, "") // remove diacritics
    .toLowerCase()
    .replace(/[^a-z0-9\s_-]/g, "") // keep alnum, space, underscore, hyphen
    .trim()
    .replace(/[\s_]+/g, "-") // spaces/underscores -> hyphen
    .replace(/-+/g, "-"); // collapse multiple hyphens

const validationSchema = Yup.object().shape({
  title: Yup.string().required("Title is required"),
  slug: Yup.string().required("Slug is required"),
  description: Yup.string().required("Description is required"),
  type: Yup.string().oneOf(["list", "number", "text", "file"]).required("Type is required"),
  value: Yup.string().when("type", {
    is: "number",
    then: (schema) => schema.matches(/^\d+$/, "Value must be an integer").required("Value is required"),
    otherwise: (schema) => schema.when("type", {
      is: "text",
      then: (schema) => schema.required("Value is required"),
      otherwise: (schema) => schema.notRequired(), // for list and file
    }),
  }),
  file: Yup.mixed().when("type", {
    is: "file",
    then: (schema) => schema.test("fileRequired", "File is required", (value) => !value || value instanceof File),
    otherwise: (schema) => schema.notRequired(),
  }),
});

const pageSize = 5;
export default function SystemSettingList() {
  const navigate = useNavigate()
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentSetting, setCurrentSetting] = useState(null);
  const triggerRef = useRef(null);

  const [settings, setSettings] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrevious, setHasPrevious] = useState(false);

  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);

  // Fetch settings for current page
  const fetchSettings = async () => {
    try {
      const { data } = await getAllSettings(page, pageSize);
      const payload = data.payload;
      setSettings(payload.paginatedResults);
      setTotalCount(payload.totalCount);
      setHasNext(payload.hasNext);
      setHasPrevious(payload.hasPrevious);
    } catch {
      setSettings([]);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, [page]);

  const handleCreateClick = (e) => {
    triggerRef.current = e.currentTarget;
    setIsEditMode(false);
    setCurrentSetting(null);
    setModalOpen(true);
  };

  // focus trap basic handling for accessibility
  const modalRef = useRef(null);
  useEffect(() => {
    if (modalOpen && modalRef.current) {
      const focusable = modalRef.current.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const onKeyDown = (e) => {
        if (e.key === "Escape") {
          setModalOpen(false);
          if (triggerRef.current) triggerRef.current.focus();
        }
        if (e.key === "Tab") {
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      };
      first && first.focus();
      document.addEventListener("keydown", onKeyDown);
      return () => document.removeEventListener("keydown", onKeyDown);
    }
  }, [modalOpen]);

  const onEdit = (row) => {
    setCurrentSetting(row);
    setIsEditMode(true);
    setModalOpen(true);
  };

  const onVisit = (row) =>{
    navigate(`/dashboard/system-setting/${row._id}`)
  };

  const onDelete = (row) => {
    setSelectedRow(row);
    setShowConfirm(true);
  };

  const handleConfirmDelete = async () => {
    try {
      await deleteSetting(selectedRow._id);
      fetchSettings();
    } catch (error) {
      console.error("Error deleting setting:", error);
    }
    setShowConfirm(false);
    setSelectedRow(null);
  };

  const handleCancelDelete = () => {
    setShowConfirm(false);
    setSelectedRow(null);
  };

  // Pagination controls
  const totalPages = Math.ceil(totalCount / pageSize);

  function FileInput({ setFieldValue, fileValue, isEditMode, currentSetting }) {
    const [preview, setPreview] = useState('');
    const [displayedFileName, setDisplayedFileName] = useState('');

    useEffect(() => {
      if (fileValue) {
        setPreview(URL.createObjectURL(fileValue));
        setDisplayedFileName(fileValue.name);
      } else if (isEditMode && currentSetting?.file) {
        setPreview(completeFileLink(currentSetting.file));
        setDisplayedFileName(currentSetting.file);
      } else {
        setPreview('');
        setDisplayedFileName('');
      }
    }, [fileValue, isEditMode, currentSetting?.file]);

    useEffect(() => {
      return () => {
        if (preview.startsWith("blob:")) {
          URL.revokeObjectURL(preview);
        }
      };
    }, [preview]);

    return (
      <label htmlFor="file">
        File:
        <input
          id="file"
          name="file"
          type="file"
          onChange={(event) => {
            const file = event.currentTarget.files[0];
            setFieldValue("file", file);
          }}
        />
        <span>{displayedFileName || "No file chosen"}</span>
        <ErrorMessage name="file" component="div" className="error-message" />
        {preview && (
          <p>
            Preview: <img src={preview} alt="file preview" />
          </p>
        )}
      </label>
    );
  }

  return (
    <div className="posts-page">
      <div className="posts-header">
        <h2>System Settings</h2>
        <button className="add-post-btn" onClick={handleCreateClick}>
          <Plus size={18} style={{ marginRight: 8, verticalAlign: "-2px" }} />
          Create system setting
        </button>
      </div>

      <div className="settings-card">
        <table className="settings-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Slug</th>
              <th>Type</th>
              <th className="actions-col">Action</th>
            </tr>
          </thead>
          <tbody>
            {settings?.length ? (
              settings?.map((row) => (
                <tr key={row.id}>
                  <td>{row.title}</td>
                  <td>{row.slug}</td>
                  <td>{row.type}</td>
                  <td className="actions-col">
                    <div className="action-btns">
                      <Tippy content="Edit" placement="top" delay={[150, 0]}>
                        <button
                          type="button"
                          className="icon-btn edit"
                          aria-label={`Edit ${row.title}`}
                          onClick={() => onEdit(row)}
                        >
                          <Edit2 size={18} />
                        </button>
                      </Tippy>
                      {
                        row.type === 'list' && 
                        <Tippy content="Visit" placement="top" delay={[150, 0]}>
                        <button
                          type="button"
                          className="icon-btn visit"
                          aria-label={`Visit ${row.title}`}
                          onClick={() => onVisit(row)}
                        >
                          <ExternalLink size={18} />
                        </button>
                      </Tippy>
                      }

                      {(row.type !== "list" || (row.subsetting?.length ?? 0) === 0) && (
                        <Tippy content="Delete" placement="top" delay={[150, 0]}>
                          <button
                            type="button"
                            className="icon-btn delete"
                            aria-label={`Delete ${row.title}`}
                            onClick={() => onDelete(row)}
                          >
                            <Trash2 size={18} />
                          </button>
                        </Tippy>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="empty-cell">
                  No system settings found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      <div className="pagination-controls">
        <button
          className="pagination-btn"
          disabled={!hasPrevious}
          onClick={() => setPage(page - 1)}
        >
          &lt; Previous
        </button>
        <span>Page {page} of {totalPages}</span>
        <button
          className="pagination-btn"
          disabled={!hasNext}
          onClick={() => setPage(page + 1)}
        >
          Next &gt;
        </button>
      </div>

      {modalOpen && (
        <div className="modal" role="dialog" aria-modal="true" aria-labelledby="settingModalTitle">
          <div className="modal-bg" onClick={() => setModalOpen(false)} />
          <div className="modal-content" ref={modalRef}>
            <h2 id="settingModalTitle">{isEditMode ? "Edit System Setting" : "Create System Setting"}</h2>
            <Formik
              initialValues={
                isEditMode
                  ? {
                      title: currentSetting.title || "",
                      slug: currentSetting.slug || "",
                      description: currentSetting.description || "",
                      type: currentSetting.type || "text",
                      value: currentSetting.type !== "file" ? currentSetting.value || "" : "",
                      file: null,
                    }
                  : { title: "", slug: "", description: "", type: "text", value: "", file: null }
              }
              validationSchema={validationSchema}
              enableReinitialize={true}
              onSubmit={(values, { setSubmitting, resetForm }) => {
                const data = new FormData();
                data.append("title", values.title);
                data.append("slug", values.slug);
                data.append("description", values.description);
                data.append("type", values.type);
                if (values.type === "file") {
                  if (values.file) {
                    data.append("file", values.file);
                  }
                  // If no new file, backend should keep existing
                } else {
                  data.append("value", values.value);
                }

                const apiCall = isEditMode
                  ? updateSetting(data, currentSetting._id)
                  : createSetting(data);

                apiCall
                  .then(() => {
                    setSubmitting(false);
                    resetForm();
                    setModalOpen(false);
                    setIsEditMode(false);
                    setCurrentSetting(null);
                    fetchSettings(); // Refresh the list after creation/update
                    if (triggerRef.current) triggerRef.current.focus();
                  })
                  .catch(() => {
                    setSubmitting(false);
                    // Handle error
                  });
              }}
            >
              {({ values, setFieldValue, isSubmitting }) => (
                <Form>
                  <label htmlFor="title">
                    Title:
                    <Field
                      id="title"
                      name="title"
                      type="text"
                      onChange={(e) => {
                        const val = e.target.value;
                        setFieldValue("title", val);
                        setFieldValue("slug", toSlug(val));
                      }}
                    />
                    <ErrorMessage name="title" component="div" className="error-message" />
                  </label>

                  <label htmlFor="slug">
                    Slug:
                    <Field id="slug" name="slug" type="text" disabled />
                    <ErrorMessage name="slug" component="div" className="error-message" />
                  </label>

                  <label htmlFor="description">
                    Description:
                    <Field id="description" name="description" type="text" />
                    <ErrorMessage name="description" component="div" className="error-message" />
                  </label>

                  <label htmlFor="type">
                    Type:
                    <Field as="select" id="type" name="type">
                      <option value="list">list</option>
                      <option value="number">number</option>
                      <option value="text">text</option>
                      <option value="file">file</option>
                    </Field>
                    <ErrorMessage name="type" component="div" className="error-message" />
                  </label>

                  {values.type === "file" ? (
                    <FileInput
                      setFieldValue={setFieldValue}
                      fileValue={values.file}
                      isEditMode={isEditMode}
                      currentSetting={currentSetting}
                    />
                  ) : (
                    <label htmlFor="value">
                      Value:
                      <Field id="value" name="value" type="text" />
                      <ErrorMessage name="value" component="div" className="error-message" />
                    </label>
                  )}

                  <div className="modal-actions">
                    <button
                      type="button"
                      className="modal-close-btn"
                      onClick={() => {
                        setModalOpen(false);
                        setIsEditMode(false);
                        setCurrentSetting(null);
                        if (triggerRef.current) triggerRef.current.focus();
                      }}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="modal-add-btn" disabled={isSubmitting}>
                      {isSubmitting ? "Saving..." : isEditMode ? "Update" : "Create"}
                    </button>
                  </div>
                </Form>
              )}
            </Formik>
          </div>
        </div>
      )}

      {showConfirm && (
        <div className="modal" role="dialog" aria-modal="true" aria-labelledby="confirmDeleteTitle">
          <div className="modal-bg" onClick={handleCancelDelete} />
          <div className="modal-content">
            <h2 id="confirmDeleteTitle">Confirm Delete</h2>
            <p>Are you sure you want to delete this setting?</p>
            <div className="modal-actions">
              <button type="button" className="modal-close-btn" onClick={handleCancelDelete}>
                No
              </button>
              <button type="button" className="modal-add-btn" onClick={handleConfirmDelete}>
                Yes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
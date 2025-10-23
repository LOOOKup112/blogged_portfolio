import { Edit2, Plus } from "react-feather";
import Tippy from "@tippyjs/react";
import "tippy.js/dist/tippy.css";
import './SubSetting.css'
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { useEffect, useRef, useState } from "react";
import { createSubSetting, deleteSetting, getSettingById,updateSubSetting } from "../../../../utils/setting";
import { completeFileLink } from "../../../../utils/file";
import { useParams } from "react-router-dom";

const toSlug = (str) =>
  str
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s_-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-");

const validationSchema = Yup.object().shape({
  title: Yup.string().required("Title is required"),
  slug: Yup.string().required("Slug is required"),
  description: Yup.string().required("Description is required"),
  link: Yup.string().url("Link must be a valid URL").notRequired(),
  file: Yup.mixed().notRequired(),
  detail: Yup.string().notRequired()
});

export default function SubSettingList() {
  const {id} = useParams()
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentSetting, setCurrentSetting] = useState(null);
  const triggerRef = useRef(null);

  const [settings, setSettings] = useState([]);
  const [page, setPage] = useState(1);

  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);

  // Fetch settings for current page
  const fetchSettings = async () => {
    try {
      const { data } = await getSettingById(id);
      const payload = data.payload;
      setSettings(payload);
    } catch {
      setSettings({});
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
        File (Optional):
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
        <h2> {settings?.title} Sub Settings</h2>
        <button className="add-post-btn" onClick={handleCreateClick}>
          <Plus size={18} style={{ marginRight: 8, verticalAlign: "-2px" }} />
          Create {settings?.title} Sub setting
        </button>
      </div>

      <div className="settings-card">
        <table className="settings-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Slug</th>
              <th className="actions-col">Action</th>
            </tr>
          </thead>
          <tbody>
            {settings?.subSetting?.length ? (
              settings?.subSetting.map((row) => (
                <tr key={row.id}>
                  <td>{row.title}</td>
                  <td>{row.slug}</td>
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
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="empty-cell">
                  No Sub settings found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="modal" role="dialog" aria-modal="true" aria-labelledby="settingModalTitle">
          <div className="modal-bg" onClick={() => setModalOpen(false)} />
          <div className="modal-content" ref={modalRef}>
            <h2 id="settingModalTitle">{isEditMode ? "Edit sub Setting" : "Create sub Setting"}</h2>
            <Formik
              initialValues={
                isEditMode
                  ? {
                      title: currentSetting.title || "",
                      slug: currentSetting.slug || "",
                      description: currentSetting.description || "",
                      detail: currentSetting.detail || "",
                      link: currentSetting.link || "",
                      file: null,
                    }
                  : { title: "", slug: "", description: "", detail: "", link: "", file: null }
              }
              validationSchema={validationSchema}
              enableReinitialize={true}
              onSubmit={(values, { setSubmitting, resetForm }) => {
                const data = new FormData();
                data.append("title", values.title);
                data.append("slug", values.slug);
                data.append("description", values.description);
                data.append('settingId', settings._id)
                if (values.link) {
                  data.append("link", values.link);
                }
                if (values.file) {
                  data.append("file", values.file);
                }
                if (values.detail) {
                  data.append("detail", values.detail);
                }
                const apiCall = isEditMode
                  ? updateSubSetting(data, currentSetting._id)
                  : createSubSetting(data);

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
                  <label htmlFor="detail">
                    detail:
                    <Field id="detail" name="detail" type="text" />
                    <ErrorMessage name="detail" component="div" className="error-message" />
                  </label>

                  <label htmlFor="link">
                    Link (Optional):
                    <Field id="link" name="link" type="text" />
                    <ErrorMessage name="link" component="div" className="error-message" />
                  </label>

                  <FileInput
                    setFieldValue={setFieldValue}
                    fileValue={values.file}
                    isEditMode={isEditMode}
                    currentSetting={currentSetting}
                  />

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

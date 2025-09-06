import React, { useState } from "react";
import "./App.css";
import browse from "./assets/browse.svg";
import axios from 'axios';

const App = () => {
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [message, setMessage] = useState("");
  const [isUploadAttempted, setIsUploadAttempted] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(1);
  const [isError,setIsError] = useState(false);

  //to select the files for upload
  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    console.log(selectedFiles);
    setFiles(selectedFiles);
    setPreviews(selectedFiles.map((file) => URL.createObjectURL(file)));
    setIsUploadAttempted(false);
    setMessage("");
  };

  //To delete the choosen files
  const handleDeleteFile = (fileIndex) => {
    const updateFiles = files.filter((_, index) => index !== fileIndex);
    setFiles(updateFiles);

    const updtaePreviews = previews.filter((_, index) => index !== fileIndex);
    URL.revokeObjectURL(previews[fileIndex]);
    setPreviews(updtaePreviews);
    setIsUploadAttempted(false);
    setMessage("");
  };


  //upload files to API or server
  const handleUploadFile = async () => {
    if (files.length == 0) {
      setMessage("No files are selected to upload.");
      setIsUploadAttempted(true);
      setIsError(true);
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setIsUploadAttempted(true);
    const formData = new FormData();
    files.forEach((file) => formData.append("images", file));

    try{
      const response = await axios.post("http://localhost:3000/upload/files", formData,{
        headers : {"content-Type " : "multipart/form-data"},
        onUploadProgress : (ProgressEvent) => {
          const percentCompleted = Math.round((ProgressEvent.loaded * 100) / ProgressEvent.total); 
          setUploadProgress(percentCompleted);
        },

      })

      setMessage(response.data.message);
      setIsError(false);

    }catch(e){
      console.error(e.message);
      setIsError(true);
      setMessage(e.response?.data?.message || "Upload failed")
    }finally{
      setUploading(false);

    }
  };

  return (
    <>
      <div className="upload-container">
        <h2>Build a File Upload App in React - Preview & Progress</h2>
        <div className="file-input-wrapper">
          <input
            type="file"
            multiple
            onChange={handleFileChange}
            id="file-upload"
            className="file-input"
          />
          <label htmlFor="file-upload" className="browse-btn">
            <img src={browse} alt="" />
            Browse Files
          </label>
          <span className="file-count">
            {files.length > 0
              ? `${files.length}  file${files.length == 1 ? "" : "s"} selected`
              : "No files selected"}
          </span>
        </div>

        <div className="preview-container">
          {previews.map((src, index) => (
            <div key={index} className="preview-wrapper">
              <img src={src} alt="..." className="preview-image" />
              <button
                className="remove-btn"
                onClick={() => handleDeleteFile(index)}
              >
                x
              </button>
            </div>
          ))}
        </div>

        <button
          className="upload-button"
          disabled={uploading}
          onClick={handleUploadFile}
        >
          {uploading ? "Uploading..." : "Upload files"}
        </button>

        {uploading && (
          <div className="progress-container">
            <div className="progress-bar" style={{width : `${uploadProgress}%`}}></div>
            <span className="progress-text">{uploadProgress}%</span>
          </div>
        )}

        {isUploadAttempted && <p className={`message ${isError ? "error" : "success"}`}>{message}</p>}
      </div>
    </>
  );
};

export default App;

import React from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import TopNotice from "../notifications/TopNotice";

export default function SessionBlockModal({ sessionType, onClose }) {
  const navigate = useNavigate();

  const getTargetPage = () => {
    if (sessionType === "NIGHT_FAST") return "Night";
    return "Day";
  };

  const handleReturn = () => {
    navigate(createPageUrl(getTargetPage()));
    onClose();
  };

  return (
    <TopNotice
      message="Complete your active timer to continue your rhythm"
      actionLabel="Return to Timer"
      onAction={handleReturn}
      onDismiss={onClose}
      type="info"
    />
  );
}
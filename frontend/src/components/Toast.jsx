import { useEffect } from "react";

// small message in the corner that hides itself after 3 seconds
function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [toast]);

  if (!toast) return null;
  return <div className={"toast " + toast.type}>{toast.text}</div>;
}

export default Toast;

import { FiAlertCircle, FiCheckCircle, FiInfo } from "react-icons/fi";
import { Toaster, ToastBar } from "react-hot-toast";
import { Provider } from "react-redux";
import { AuthProvider } from "../../contexts/AuthContext";
import { StoreProvider } from "../../contexts/StoreContext";
import { store } from "../../redux/store";

function ToastIcon({ type }) {
  if (type === "success") {
    return <FiCheckCircle size={18} />;
  }
  if (type === "error") {
    return <FiAlertCircle size={18} />;
  }
  return <FiInfo size={18} />;
}

export function AppProviders({ children }) {
  return (
    <Provider store={store}>
      <AuthProvider>
        <StoreProvider>
          {children}
          <Toaster
            position="top-center"
            gutter={14}
            toastOptions={{
              duration: 3200,
              className: "luxury-toast-shell",
              style: {
                background: "transparent",
                boxShadow: "none",
                padding: 0,
              },
              success: { duration: 2800 },
              error: { duration: 3600 },
            }}
          >
            {(toastInstance) => (
              <ToastBar toast={toastInstance}>
                {({ icon, message }) => (
                  <div
                    className={`luxury-toast luxury-toast-${toastInstance.type || "blank"} ${
                      toastInstance.visible ? "luxury-toast-enter" : "luxury-toast-leave"
                    }`}
                  >
                    <div className="luxury-toast-icon">
                      {icon || <ToastIcon type={toastInstance.type} />}
                    </div>
                    <div className="min-w-0">
                      <p className="luxury-toast-label">
                        {toastInstance.type === "success"
                          ? "Confirmed"
                          : toastInstance.type === "error"
                            ? "Attention"
                            : "Notice"}
                      </p>
                      <div className="luxury-toast-message">{message}</div>
                    </div>
                  </div>
                )}
              </ToastBar>
            )}
          </Toaster>
        </StoreProvider>
      </AuthProvider>
    </Provider>
  );
}

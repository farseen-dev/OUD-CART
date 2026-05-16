import { Toaster } from "react-hot-toast";
import { Provider } from "react-redux";
import { AuthProvider } from "../../contexts/AuthContext";
import { StoreProvider } from "../../contexts/StoreContext";
import { store } from "../../redux/store";

export function AppProviders({ children }) {
  return (
    <Provider store={store}>
      <AuthProvider>
        <StoreProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: "rgba(12, 12, 12, 0.95)",
                color: "#f7f3ea",
                border: "1px solid rgba(198, 161, 91, 0.25)",
              },
            }}
          />
        </StoreProvider>
      </AuthProvider>
    </Provider>
  );
}

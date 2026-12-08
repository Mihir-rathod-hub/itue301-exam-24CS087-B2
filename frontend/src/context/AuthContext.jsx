import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

const TOKEN_KEY = 'swiftparcel_token';
const CUSTOMER_KEY = 'swiftparcel_customer';

function loadInitialAuth() {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const rawCustomer = localStorage.getItem(CUSTOMER_KEY);
    const customer = rawCustomer ? JSON.parse(rawCustomer) : null;
    if (token && customer) {
      return {
        customer,
        token,
        role: customer.role || null,
      };
    }
  } catch {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(CUSTOMER_KEY);
  }
  return { customer: null, token: null, role: null };
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(loadInitialAuth);

  const login = (customerData, jwtToken) => {
    localStorage.setItem(TOKEN_KEY, jwtToken);
    localStorage.setItem(CUSTOMER_KEY, JSON.stringify(customerData));
    setAuth({
      customer: customerData,
      token: jwtToken,
      role: customerData?.role || null,
    });
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(CUSTOMER_KEY);
    setAuth({
      customer: null,
      token: null,
      role: null,
    });
  };

  return (
    <AuthContext.Provider value={{ ...auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}

export default AuthContext;

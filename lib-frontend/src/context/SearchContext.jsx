import { createContext, useContext, useState } from "react";

const SearchContext = createContext();

export const SearchProvider = ({ children }) => {
  const [query, setQuery] = useState("");
  
  // Book filters
  const [category, setCategory] = useState("");
  const [year, setYear] = useState("");
  
  // User/Member filters
  const [role, setRole] = useState("");

  const clearFilters = () => {
    setCategory("");
    setYear("");
    setRole("");
  };

  return (
    <SearchContext.Provider
      value={{
        query,
        setQuery,
        category,
        setCategory,
        year,
        setYear,
        role,
        setRole,
        clearFilters,
      }}
    >
      {children}
    </SearchContext.Provider>
  );
};

export const useSearch = () => {
  const context = useContext(SearchContext);
  if (!context) {
    throw new Error("useSearch must be used within SearchProvider");
  }
  return context;
};
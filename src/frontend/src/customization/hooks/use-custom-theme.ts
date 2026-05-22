// Custom Hook to manage theme logic

import { useEffect, useState } from "react";
import { useDarkStore } from "@/stores/darkStore";

const useTheme = () => {
  const [systemTheme, setSystemTheme] = useState(false);
  const { setDark, dark } = useDarkStore((state) => ({
    setDark: state.setDark,
    dark: state.dark,
  }));

  useEffect(() => {
    // Liquid Glass UI is always light theme
    setDark(false);
    setSystemTheme(false);
  }, []);

  const setThemePreference = (theme) => {
    // Ignore updates, enforce light theme
    setDark(false);
    setSystemTheme(false);
  };

  return { systemTheme: false, dark: false, setThemePreference };
};

export default useTheme;

import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";

export const useTitle = (title) => {
  useEffect(() => {
    document.title = `${title} | GameVerse`;
  }, [title]);
};

/** Loads data on mount. `load` must be stable (defined outside the component or memoized). */
export const useLoad = (load) => {
  const [state, setState] = useState({ data: null, error: null, loading: true });

  const reload = useCallback(() => {
    let current = true;
    setState((old) => ({ ...old, error: null, loading: true }));
    load().then(
      (data) => current && setState({ data, error: null, loading: false }),
      (error) => current && setState((old) => ({ ...old, error, loading: false }))
    );
    return () => {
      current = false;
    };
  }, [load]);

  useEffect(() => reload(), [reload]);

  const setData = useCallback(
    (change) => setState((old) => ({ ...old, data: change(old.data) })),
    []
  );
  return { ...state, reload, setData };
};

export const copyText = async (text, label = "Copied") => {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(label);
  } catch {
    toast.error("Could not copy. Select the text and copy it yourself.");
  }
};

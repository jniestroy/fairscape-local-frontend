import { useCallback, useRef } from "react";
import { useRoCrates } from "../context/RoCrateContext";
import { LoadedCrate } from "../types";

export const useDirectoryPicker = () => {
  const { setCrates, setIsLoading } = useRoCrates();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const openPicker = useCallback(() => {
    if (!inputRef.current) {
      const input = document.createElement("input");
      input.type = "file";
      input.setAttribute("webkitdirectory", "");
      input.setAttribute("directory", "");
      input.multiple = true;
      inputRef.current = input;

      input.addEventListener("change", async () => {
        const files = input.files;
        if (!files || files.length === 0) return;

        setIsLoading(true);

        const roCrateFiles: File[] = [];
        for (let i = 0; i < files.length; i++) {
          const file = files[i];
          if (file.name === "ro-crate-metadata.json") {
            roCrateFiles.push(file);
          }
        }

        const loaded: LoadedCrate[] = [];
        for (const file of roCrateFiles) {
          try {
            const text = await file.text();
            const metadata = JSON.parse(text);
            const filePath = (file as any).webkitRelativePath || file.name;
            const lastSlash = filePath.lastIndexOf("/");
            const crateDir = lastSlash >= 0 ? filePath.substring(0, lastSlash) : "";
            loaded.push({
              fileName: file.name,
              filePath,
              metadata,
              crateDir,
            });
          } catch (err) {
            console.error(
              `Failed to parse ${(file as any).webkitRelativePath}: ${err}`
            );
          }
        }

        setCrates(loaded);
        setIsLoading(false);

        // Reset so same directory can be re-selected
        input.value = "";
      });
    }

    inputRef.current.click();
  }, [setCrates, setIsLoading]);

  return { openPicker };
};

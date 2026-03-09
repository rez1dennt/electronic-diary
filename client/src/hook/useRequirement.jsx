import { useCallback, useContext, useEffect, useState } from "react";
import { RequirementsContext } from "../context/RequirementsContext.jsx";

export const useRequirement = (checkFn) => {
  const [isValid, setIsValid] = useState(false);
  const [requirementId] = useState(() => Math.random().toString(36).substr(2, 9));
  const context = useContext(RequirementsContext);

  const check = useCallback(() => {
    if (!checkFn) return false;

    try {
      const result = checkFn();
      const newIsValid = Boolean(result);

      if (newIsValid !== isValid) {
        setIsValid(newIsValid);
        if (context?.updateRequirement) {
          context.updateRequirement(requirementId, newIsValid);
        }
      }

      return newIsValid;
    } catch (error) {
      console.error("Error in requirement check:", error);
      return false;
    }
  }, [checkFn, isValid, context, requirementId]);

  useEffect(() => {
    return () => {
      if (context?.removeRequirement) {
        context.removeRequirement(requirementId);
      }
    };
  }, [context, requirementId]);

  useEffect(() => {
    if (checkFn) {
      check();
    }
  }, [checkFn, check]);

  return { isValid, check };
};

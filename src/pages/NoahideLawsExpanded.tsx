import { Navigate } from "react-router-dom";

// The expanded reading page has been replaced by the interactive course
// experience at /seven-laws. Keep this route as a redirect so old links
// (and search-indexed URLs) continue to work.
const NoahideLawsExpanded = () => <Navigate to="/seven-laws" replace />;

export default NoahideLawsExpanded;

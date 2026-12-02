import React from "react";

type Props = React.AnchorHTMLAttributes<HTMLAnchorElement>;

// Opens in a new tab without giving the other site access to this one
export const ExternalLink: React.FC<Props> = (props) => {
  return <a target="_blank" rel="noopener noreferrer" {...props} />;
};

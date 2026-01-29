import "./prefabs.scss";
import React from "react";
import { Layout } from "../layout/layout";
import { ChevronDownIcon } from "../icons/icons";
import { Text } from "../text/text";
import { MetaText } from "../TextMeta/TextMeta";

export const ForwardLink = React.memo(({
                                         children,
                                         className = "",
                                         link,
                                         name,
                                         ...props
                                       }) => {
  return (
    <Layout
      orientation="horizontal"
      className={`prefab__forward_link ${className}`}
      space_between={true}
      {...props}
    >
      <Text weight="semibold" size="default">{name}</Text>
      <ChevronDownIcon className="chevron-right icon_text" />
    </Layout>
  );
});

export const ForwardCountLink = React.memo(({
                                              children,
                                              className = "",
                                              link,
                                              name,
                                              count,
                                              ...props
                                            }) => {
  return (
    <Layout
      orientation="horizontal"
      className={`prefab__forward_link ${className}`}
      space_between={true}
      {...props}
    >
      <Layout orientation="horizontal" align="center" gap="8px">
        <Text weight="semibold" size="default">{name}</Text>
        {count > 0 && <MetaText>{count}</MetaText>}
      </Layout>
      
      <ChevronDownIcon className="chevron-right icon_text" />
    </Layout>
  );
});

export const ForwardCountLinkHeader = React.memo(({
                                                    children,
                                                    className = "",
                                                    link,
                                                    name,
                                                    count,
                                                    ...props
                                                  }) => {
  return (
    <Layout
      orientation="horizontal"
      className={`prefab__forward_link ${className}`}
      space_between={true}
      {...props}
    >
      <Layout orientation="horizontal" align="center" gap="8px">
        <Text size="header-section" weight="semibold" as="h2">{name}</Text>
        {count > 0 && <MetaText>{count}</MetaText>}
      </Layout>
      
      <ChevronDownIcon className="chevron-right icon_text" />
    </Layout>
  );
});

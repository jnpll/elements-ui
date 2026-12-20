"use client"

import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { XIcon } from "lucide-react"
import { cn } from "../lib/utils.js"

/**
 * Page tabs: the pages a person has open, shown like browser tabs. Each tab is a link to a page
 * and can carry an icon and a close button. This is navigation between pages, not the Tabs
 * component, which switches panels inside one page. The app owns the list of open pages.
 *
 *   <PageTabs aria-label="Open tabs">
 *     <PageTabsList>
 *       <PageTab active>
 *         <BugIcon aria-hidden="true" />
 *         <PageTabLink href="/findings">Findings</PageTabLink>
 *         <PageTabClose aria-label="Close Findings" onClick={close} />
 *       </PageTab>
 *     </PageTabsList>
 *   </PageTabs>
 */
function PageTabs({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      data-slot="page-tabs"
      className={cn("flex min-w-0 overflow-x-auto", className)}
      {...props}
    />
  )
}

function PageTabsList({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="page-tabs-list"
      className={cn("flex items-center gap-1", className)}
      {...props}
    />
  )
}

const PageTabContext = React.createContext(false)

function PageTab({
  active = false,
  className,
  ...props
}: React.ComponentProps<"li"> & { active?: boolean }) {
  return (
    <PageTabContext.Provider value={active}>
      <li
        data-slot="page-tab"
        data-active={active ? "" : undefined}
        className={cn(
          "relative flex h-8 items-center gap-2 rounded-md pr-2.5 pl-2 text-sm text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground has-data-[slot=page-tab-close]:pr-1 data-active:bg-sidebar-accent data-active:text-sidebar-accent-foreground [&>svg]:size-4 [&>svg]:shrink-0",
          className
        )}
        {...props}
      />
    </PageTabContext.Provider>
  )
}

/** The tab's link. It covers the whole tab, so a click anywhere but the close button opens it. */
function PageTabLink({
  className,
  render,
  ...props
}: useRender.ComponentProps<"a">) {
  const active = React.useContext(PageTabContext)
  return useRender({
    defaultTagName: "a",
    props: mergeProps<"a">(
      {
        "aria-current": active ? "page" : undefined,
        className: cn(
          "font-medium whitespace-nowrap outline-none after:absolute after:inset-0 after:rounded-[inherit] focus-visible:after:ring-2 focus-visible:after:ring-sidebar-ring",
          className
        ),
      },
      props
    ),
    render,
    state: {
      slot: "page-tab-link",
    },
  })
}

/** Closes the tab. Give it an accessible name that says which tab, for example "Close Findings". */
function PageTabClose({
  className,
  children,
  ...props
}: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      data-slot="page-tab-close"
      className={cn(
        "relative z-10 flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-foreground/10 hover:text-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring [&>svg]:size-3.5",
        className
      )}
      {...props}
    >
      {children ?? <XIcon aria-hidden="true" />}
    </button>
  )
}

export { PageTabs, PageTabsList, PageTab, PageTabLink, PageTabClose }

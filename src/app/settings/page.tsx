import { redirect } from "next/navigation";

/** Settings lives in a modal now — keep the route for old links. */
export default function SettingsRoute() {
  redirect("/?settings=1");
}

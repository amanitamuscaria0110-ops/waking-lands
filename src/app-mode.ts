/** Dev host UI: sidebar, toolbar, logs. Production hides it unless ?debug=1 */
export function showDevUi(): boolean {
  if (import.meta.env.DEV) return true;
  return new URLSearchParams(window.location.search).has('debug');
}

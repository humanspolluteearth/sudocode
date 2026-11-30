//! The Sudocode shell: a window around the web build, the file dialogs, and the native menu.
//! It has no IDE logic; everything the student sees is the web app in `apps/web`.

use tauri::Emitter;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let builder = tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init());

    // The native menu only exists on desktop; phones have no window menu.
    #[cfg(desktop)]
    let builder = builder
        .setup(|app| {
            use tauri::menu::{MenuBuilder, MenuItemBuilder, SubmenuBuilder};
            // The items carry no keyboard shortcuts on purpose: the page already handles Ctrl+S and
            // Ctrl+Shift+S, and a native shortcut as well would save twice.
            let new = MenuItemBuilder::with_id("new", "New file").build(app)?;
            let open = MenuItemBuilder::with_id("open", "Open…").build(app)?;
            let save = MenuItemBuilder::with_id("save", "Save").build(app)?;
            let save_as = MenuItemBuilder::with_id("saveAs", "Save as…").build(app)?;
            let save_all = MenuItemBuilder::with_id("saveAll", "Save all").build(app)?;
            let file = SubmenuBuilder::new(app, "File")
                .items(&[&new, &open])
                .separator()
                .items(&[&save, &save_as, &save_all])
                .separator()
                .quit()
                .build()?;
            // Edit uses the system's own commands, so copy and paste work in the editor on every platform.
            let edit = SubmenuBuilder::new(app, "Edit")
                .undo()
                .redo()
                .separator()
                .cut()
                .copy()
                .paste()
                .select_all()
                .build()?;
            let menu = MenuBuilder::new(app).items(&[&file, &edit]).build()?;
            app.set_menu(menu)?;
            Ok(())
        })
        // A menu click goes to the page as a "menu" event whose payload is the item id; the page maps it to
        // the same action as its own File menu (packages/ui/src/tauri-host.ts).
        .on_menu_event(|app, event| {
            let _ = app.emit("menu", event.id().as_ref());
        });

    builder
        .run(tauri::generate_context!())
        .expect("error while running Sudocode");
}

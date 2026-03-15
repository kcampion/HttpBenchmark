const electron = require('electron')
const BrowserWindow = electron.BrowserWindow
const Menu = electron.Menu
const app = electron.app
const openAboutWindow = require('about-window').default
const join = require('path').join

const analytics = require(__base + '/main_process/modules/google-analytics');
const deskmetrics = require('deskmetrics')

let template = [
    /*{
        label: 'File',
        submenu: [
            {
                label: 'Close',
                accelerator: 'Command+W',
                click: function () {
                    app.hide();
                }
            }
        ]
    },*/
    {
        label: "Edit",
        submenu: [{
                label: "Undo",
                accelerator: "CmdOrCtrl+Z",
                selector: "undo:"
            },
            {
                label: "Redo",
                accelerator: "Shift+CmdOrCtrl+Z",
                selector: "redo:"
            },
            {
                type: "separator"
            },
            {
                label: "Cut",
                accelerator: "CmdOrCtrl+X",
                selector: "cut:"
            },
            {
                label: "Copy",
                accelerator: "CmdOrCtrl+C",
                selector: "copy:"
            },
            {
                label: "Paste",
                accelerator: "CmdOrCtrl+V",
                selector: "paste:"
            },
            {
                label: "Select All",
                accelerator: "CmdOrCtrl+A",
                selector: "selectAll:"
            }
        ]
    },
    /*{
        label: 'Actions',
        submenu: [
            {
                label: 'Host to Client',
                click: function (msg) {
                    var msg = 'Host: Hiya Amy App Stack!';
                    angular.send(msg);
                }
              }
        ]
      },*/
    {
        label: 'Window',
        role: 'window',
        submenu: [{
            label: 'Minimize',
            accelerator: 'CmdOrCtrl+M',
            role: 'minimize'
        }, {
            label: 'Close',
            accelerator: 'CmdOrCtrl+W',
            role: 'close'
        }, {
            type: 'separator'
        }, {
            label: 'Reopen Window',
            accelerator: 'CmdOrCtrl+Shift+T',
            enabled: false,
            key: 'reopenMenuItem',
            click: function () {
                app.emit('activate')
            }
        }]
    }
    /*, {
        label: 'Help',
        role: 'help',
        submenu: [{
            label: 'Learn More',
            click: function () {
                electron.shell.openExternal('http://electron.atom.io')
            }
  }]
}*/
]

if (global.conf_shared.debug === true) {
    var templateDev = {
        label: 'Development',
        submenu: [{
            label: 'Reload',
            accelerator: 'CmdOrCtrl+R',
            click: function () {
                electron.BrowserWindow.getFocusedWindow().webContents.reloadIgnoringCache();
            }
        }, {
            label: 'Toggle DevTools',
            accelerator: 'Alt+CmdOrCtrl+I',
            click: function () {
                electron.BrowserWindow.getFocusedWindow().toggleDevTools();
            }
        }]
    };
    template.push(templateDev);
}

function addUpdateMenuItems(items, position) {
    //if (process.mas) return

    //const version = electron.app.getVersion()
    let updateItems = [{
        label: 'Checking for Update',
        enabled: false,
        key: 'checkingForUpdate'
    }, {
        label: 'Check for Update...',
        visible: false,
        key: 'checkForUpdate',
        click: function () {
            electron.autoUpdater.checkForUpdates()
        }
    }, {
        label: 'Restart and Install Update',
        enabled: true,
        visible: false,
        key: 'restartToUpdate',
        click: function () {
            electron.autoUpdater.quitAndInstall()
        }
    }]

    items.splice.apply(items, [position, 0].concat(updateItems))
}

function findReopenMenuItem() {
    const menu = Menu.getApplicationMenu()
    if (!menu) return

    let reopenMenuItem
    menu.items.forEach(function (item) {
        if (item.submenu) {
            item.submenu.items.forEach(function (item) {
                if (item.key === 'reopenMenuItem') {
                    reopenMenuItem = item
                }
            })
        }
    })
    return reopenMenuItem
}

if (process.platform === 'darwin') {
    const name = electron.app.getName()
    template.unshift({
        label: 'name',
        submenu: [{
            label: `About ${name}`,
            click: () => {
                // Analytics event
                analytics.getSession().event('Action', 'click_about', {
                        clientID: analytics.getMachineId()
                    })
                    .then((response) => {
                        //return response;
                        //console.log(response);
                    }).catch((err) => {
                        //return err;
                        console.error(err);
                    });
                deskmetrics.send('click_about', {})

                openAboutWindow({
                    icon_path: join(__dirname, '../../Icon.png'),
                    copyright: 'Copyright (c) ' + new Date().getFullYear() + ' Kevin Campion'
                })
            }
        }, {
            type: 'separator'
        }, {
            label: 'Services',
            role: 'services',
            submenu: []
        }, {
            type: 'separator'
        }, {
            label: `Hide ${name}`,
            accelerator: 'Command+H',
            role: 'hide'
        }, {
            label: 'Hide Others',
            accelerator: 'Command+Alt+H',
            role: 'hideothers'
        }, {
            label: 'Show All',
            role: 'unhide'
        }, {
            type: 'separator'
        }, {
            label: 'Quit',
            accelerator: 'Command+Q',
            click: function () {
                app.quit()
            }
        }]
    })

    // Window menu.
    /*template[3].submenu.push({
        type: 'separator'
    }, {
        label: 'Bring All to Front',
        role: 'front'
    })*/

    //addUpdateMenuItems(template[0].submenu, 1)
}

if (process.platform === 'win32') {
    /*const helpMenu = template[template.length - 1].submenu
    addUpdateMenuItems(helpMenu, 0)*/

    const name = electron.app.getName()
    template.unshift({
        label: 'File',
        submenu: [{
            label: `About ${name}`,
            click: () => openAboutWindow({
                icon_path: join(__dirname, '../../resources/app-icon/mac/Icon.png'),
                copyright: 'Copyright (c) ' + new Date().getFullYear() + ' Kevin Campion'
            })
        }, {
            type: 'separator'
        }, {
            label: 'Quit',
            accelerator: 'Command+Q',
            click: function () {
                app.quit()
            }
        }]
    })

    // Add "Check for update" int the first menu after "About xxx"
    addUpdateMenuItems(template[0].submenu, 1)
}

app.on('ready', function () {
    const menu = Menu.buildFromTemplate(template)
    Menu.setApplicationMenu(menu)
})

app.on('browser-window-created', function () {
    let reopenMenuItem = findReopenMenuItem()
    if (reopenMenuItem) reopenMenuItem.enabled = false
})

app.on('window-all-closed', function () {
    let reopenMenuItem = findReopenMenuItem()
    if (reopenMenuItem) reopenMenuItem.enabled = true
})
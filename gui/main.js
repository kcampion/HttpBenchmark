const electron = require('electron');
const {
    app,
    BrowserWindow
} = electron
const path = require('path')
//const glob = require('glob')
const isDev = require('electron-is-dev');
////const autoUpdater = require('./auto-updater');
const windowStateKeeper = require('electron-window-state')
const positioner = require('electron-positioner')

global.__base = __dirname

const analytics = require(__base + '/main_process/modules/google-analytics');

const deskmetrics = require('deskmetrics')
const pkg = require(__base + '/package.json')
deskmetrics.start({
    appId: '9M1b8eae18'
}).then(() => {
    // Set properties
    deskmetrics.setProperty('version', pkg.version)
})

global.conf_shared = {}

//const debug = /--debug/.test(process.argv[2])
const debug = isDev
//const debug = false;
global.conf_shared.debug = debug; // debug
const electronConnectActive = false;

/*if (debug === true) {
    if(electronConnectActive === true) {
        var electronConnect = require('electron-connect').client;
    }
}*/

global.conf_shared.appRoot = path.resolve(__dirname);
global.conf_shared.appUserData = app.getPath('userData');

var mainWindow = null

function initialize() {
    const shouldQuit = makeSingleInstance()
    if (shouldQuit) {
        return app.quit()
    }

    //loadApp()
    require('./main_process/menus/application-menu.js')

    function createWindow() {

        global.conf_shared.windowWidth = 835;
        global.conf_shared.windowHeight = 410; // 1 url

        /*if (debug === true) {
            global.conf_shared.windowWidth = 1836;
        }*/

        // Load the previous state with fallback to defaults
        let mainWindowState = windowStateKeeper({
            defaultWidth: global.conf_shared.windowWidth,
            defaultHeight: global.conf_shared.windowHeight
        });

        // Loading
        let loading = new BrowserWindow({
            show: false,
            frame: false,
            x: mainWindowState.x,
            y: mainWindowState.y,
            width: global.conf_shared.windowWidth,
            height: global.conf_shared.windowHeight
        })
        loading.once('show', () => {
            require('./main_process/communication/msg.js')

            var windowOptions = {
                show: false, // Because we use a loafing page
                frame: false,
                x: mainWindowState.x,
                y: mainWindowState.y,
                width: global.conf_shared.windowWidth,
                height: global.conf_shared.windowHeight,
                //width: windowWidth,
                //minWidth: global.conf_shared.windowWidth,
                //maxWidth: global.conf_shared.windowWidth,
                //height: windowHeight,
                //minHeight: global.conf_shared.windowHeight,
                //minHeight: 520, // 2 urls
                //maxHeight: 910, // 2 urls
                //maxHeight: 950, // 2 urls
                resizable: false,
                titleBarStyle: 'hidden',
                fullscreen: false,
                fullscreenable: false
            }

            if (debug === true) {
                delete windowOptions.maxWidth;
            }

            if (process.platform === 'linux') {
                windowOptions.icon = path.join(__dirname, '/resources/app-icon/png/512.png')
            }

            mainWindow = new BrowserWindow(windowOptions)

            mainWindow.webContents.once('dom-ready', () => {
                console.log('main loaded')
                mainWindow.show()
                loading.hide()
                loading.close()
            })

            // Let us register listeners on the window, so we can update the state
            // automatically (the listeners will be removed when the window is closed)
            // and restore the maximized or full screen state
            mainWindowState.manage(mainWindow);

            mainWindow.loadURL(path.join('file://', __dirname, '/index.html'));
            mainWindow.webContents.on('did-finish-load', () => {
                mainWindow.webContents.send('electron-msg', {
                    action: 'share_data',
                    data: {
                        conf_shared: global.conf_shared,
                        pkg: pkg
                    }
                });
            })

            // Launch fullscreen with DevTools open, usage: npm run debug
            if (debug) {
                mainWindow.webContents.openDevTools()
                require('devtron').install()
            }

            /*if (debug === true) {
                if(electronConnectActive === true) {
                  electronConnect.create(mainWindow);
                }
            }*/

            //mainWindow.setMaximumSize(835, 900);

            var positionerWindow = new positioner(mainWindow);
            positionerWindow.move('center');

            global.conf_shared.mainWindow = mainWindow;
            global.conf_shared.positionerWindow = positionerWindow;

            mainWindow.on('closed', function () {
                mainWindow = null
            })
            mainWindow.webContents.on('did-fail-load', (err) => {
                console.log('>>>>>>>>>>>> whoops3 there was an error');
            })

            //@todo: see
            // @source: https://github.com/electron/electron/issues/984
            /*mainWindow.on ('blur', function () {
              console.log('----- blur');
              setImmediate(function() {
                if ( !BrowserWindow.getFocusedWindow() ) {
                  /// none of my atom-shell windows get focused, safely send 'totally-blur' message here!
                }
              });
            }.bind(this));*/

            // Analytics page view
            analytics.getSession().screen(app.getName(), app.getVersion(), 'com.electron.http-benchmark', 'com.electron.http-benchmark', 'Main window', analytics.getMachineId())
                .then((response) => {
                    //return response;
                    //console.log(response);
                }).catch((err) => {
                    //return err;
                    console.error(err);
                });

            analytics.getSession().send('lang', {
                    lang: app.getLocale()
                })
                .then((response) => {
                    //return response;
                }).catch((err) => {
                    //return err;
                    console.error(err);
                });

        })
        loading.loadURL(path.join('file://', __dirname, '/loading.html'))
        loading.show()
    }

    app.on('ready', () => {
        console.log('-- app.on ready')
        createWindow()
        ////autoUpdater.initialize()
    })

    app.on('window-all-closed', () => {
        console.log('-- app.on window-all-closed')
        //if (process.platform !== 'darwin') { // to keep the application open (Mac os behaviour)
        app.quit()
        //}
    })

    app.on('activate', () => {
        console.log('-- app.on activate')
        if (mainWindow === null) {
            createWindow()
        }
    })

    app.on('before-quit', () => {
        console.log('-- app.on before-quit')

        // Analytics page view
        analytics.getSession().timingTrk('Category', 'jsonLoader', {}, analytics.getMachineId())
            .then((response) => {
                //return response;
                //console.log(response);
            }).catch((err) => {
                //return err;
                console.error(err);
            });

        mainWindow.removeAllListeners('close');
        mainWindow.close();
    });

    process.on('uncaughtException', (err) => {
        console.error('>>>>>>>>>>>> Uncaught Exception from host:');
        console.error(err);
    })
    /*mainWindow.on('unresponsive', (err) => {
      console.log('>>>>>>>>>>>> whoops2 there was an error');
  })*/

}

// Make this app a single instance app.
//
// The main window will be restored and focused instead of a second window
// opened when a person attempts to launch a second instance.
//
// Returns true if the current version of the app should quit instead of
// launching.
function makeSingleInstance() {
    if (process.mas) return false

    return app.makeSingleInstance((commandLine, workingDirectory) => {
        if (mainWindow) {
            if (mainWindow.isMinimized()) mainWindow.restore()
            mainWindow.focus()
        }
    })
}

// Require each JS file in the main-process dir
/*function loadApp() {
    var files = glob.sync(path.join(__dirname, 'app/main-process/**-/*.js'))
    files.forEach(function (file) {
        require(file)
    })
    //autoUpdater.updateMenu()
}*/
/*
// Handle Squirrel on Windows startup events
switch (process.argv[1]) {
case '--squirrel-install':
    autoUpdater.createShortcut(function () {
        app.quit()
    })
    break
case '--squirrel-uninstall':
    autoUpdater.removeShortcut(function () {
        app.quit()
    })
    break
case '--squirrel-obsolete':
case '--squirrel-updated':
    app.quit()
    break
default:
    initialize()
}
*/
initialize()
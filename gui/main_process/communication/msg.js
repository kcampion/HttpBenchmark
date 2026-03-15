const electron = require('electron')
const { ipcMain } = electron

//const nodeUrl = require('url');
//const storage = require('electron-json-storage');

//const request = require('request');
const request = require('requestretry')

const analytics = require(__base + '/main_process/modules/google-analytics')
const deskmetrics = require('deskmetrics')

const { SubStart } = require('./sub/start.js')

global.cancel = false

//Start listening for client messages
ipcMain.on('electron-msg', (event, msg) => {
  console.log('@@@ message from client with ' + msg.action + ':', JSON.stringify(msg))

  if (msg.action === 'errorInWindow') {
    console.error('>>>>>>>>>>>> Error from client:')
    console.error(msg.data)
  } else if (msg.action === 'cancel') {
    cancel = true
    event.sender.send('electron-msg', {
      action: 'canceled_progress',
      callback: msg.callback
    })
  } else if (msg.action === 'reset_cancel') {
    cancel = false
    event.sender.send('electron-msg', {
      action: 'reset_cancel',
      callback: msg.callback
    })
  } else if (msg.action === 'start' && cancel === false) {
    const subStart = new SubStart(msg, event, analytics, deskmetrics)
  } else if (msg.action === 'resize_height') {
    var newHeight = 410
    if (msg.nbUrls === 1) {
      newHeight = 410
    } else if (msg.nbUrls === 2) {
      newHeight = 485
    } else if (msg.nbUrls === 3) {
      newHeight = 508
    } else if (msg.nbUrls === 4) {
      newHeight = 591
    } else if (msg.nbUrls === 5) {
      newHeight = 674
    }

    if (msg.isGraphDisplayed === true) {
      newHeight += 415
    }

    // global.conf_shared failed after compilation => ???
    global.conf_shared.mainWindow.setSize(global.conf_shared.windowWidth, newHeight)

    //const currentWindow = remote.getCurrentWindow()
    //const focussedWindow = BrowserWindow.getFocusedWindow()
    //currentWindow.mainWindow.setSize(global.conf_shared.windowWidth, newHeight);
  } else if (msg.action === 'add_analytic_event') {
    // Analytics event

    var moreInfo = {
      clientID: analytics.getMachineId()
    }
    if (msg.evLabel !== undefined && msg.evValue !== undefined) {
      moreInfo.evLabel = msg.evLabel
      moreInfo.evValue = msg.evValue
    }

    // 1param = Category (Ex. Action)
    // 2param = Action
    analytics
      .getSession()
      .event(msg.evCategory, msg.evAction, moreInfo)
      .then(response => {
        //return response;
        //console.log(response);
      })
      .catch(err => {
        //return err;
        console.error(err)
      })

    deskmetrics.send(msg.evAction, msg)
  } else if (msg.action === 'send_email') {
    var formData = {
      subject: 'Feedback from HttpBenchmark',
      message: msg.message
    }

    var req = request(
      {
        //url: 'http://localhost:807/email/send',
        url: 'https://api.logriver.io/email/send',
        method: 'POST',
        headers: {
          'User-Agent': 'request'
        },
        form: formData,
        json: true,
        timeout: timeout,
        //followRedirect: true,
        //maxRedirects: 10,
        /*headers: {
                'Cookie': 'connect.sid=s%3A2METvTZ7cA2lQolQzlsqpDhtx7KfClop.xnJB0%2ByYeCCruIz36KuIpf1N4CTLx7OYf6hsPkrzdEQ; token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiIzOGM2Y2Y5MC04NzIyLTExZTYtOTVhMi1mM2E0MWIzM2M1ZDIiLCJyb2xlIjoidXNlciIsImlhdCI6MTQ4Njc1OTAyMiwiZXhwIjoxNTE4Mjk1MDIyfQ.WvTvTXnps24uaz9pALat96BHKGzAwqQyvSSw85nlPZM; gsScrollPos=; csrfToken=DoipwUjiCQN2CxQ4GojGhJisJ8p8RSGobmpIG8zywDO7B3o/9jOfmRfN4JDVgziSyiTa3PdiR4eXywDho5Z28A==; XSRF-TOKEN=2VlVLHTIM7W0uBsbwKDP7PcQZOVsigjVQVy%2BE%3D; io=qWeRpHqa3-1vI-F5AAAA',
                'X-XSRF-TOKEN': '2VlVLHTIM7W0uBsbwKDP7PcQZOVsigjVQVy+E='
            },*/
        // The below parameters are specific to request-retry
        maxAttempts: 0 // (default) try 5 times
        //retryDelay: retryDelay, // (default) wait for 5s before trying again
        //retryStrategy: request.RetryStrategies.HTTPOrNetworkError // (default) retry on 5xx or network errors
        //agent:false
        //time : true
        //json: true
      },
      (error, response, body) => {}
    )
  }
})

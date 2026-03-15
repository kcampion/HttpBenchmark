const sleep = require('promise.sleep')
//const request = require('sync-request');
const async = require('async')
//const request = require('request');
const request = require('requestretry')
const _ = require('lodash')

export class SubStart {
  constructor(msg, event, analytics, deskmetrics) {
    this.msg = msg
    this.event = event

    var result = {}
    result.result1 = {
      average: 0,
      metrics: []
    }
    result.result2 = {
      average: 0,
      metrics: []
    }
    result.result3 = {
      average: 0,
      metrics: []
    }

    var nbCheckByUrl = 10
    this.timeout = 8000
    this.maxAttempts = 2
    this.retryDelay = 2000
    if (this.msg.nb_check !== undefined) {
      nbCheckByUrl = parseInt(this.msg.nb_check)
    }

    // Analytics event
    analytics
      .getSession()
      .event('Action', 'click_start', {
        evLabel: 'nb_url',
        evValue: this.msg.urls.length,
        clientID: analytics.getMachineId()
      })
      .then(response => {
        //return response;
        //console.log(response);
      })
      .catch(err => {
        //return err;
        console.error(err)
      })
    deskmetrics.send('click_start', {
      nb_url: this.msg.urls.length
    })

    if (this.msg.tornado === false) {
      if (this.msg.urls[2] !== undefined) {
        this._callXTime('result1', this.msg.urls[0].url, () => {
          this._callXTime('result2', this.msg.urls[1].url, () => {
            this._callXTime('result3', this.msg.urls[2].url, () => {
              console.log('finish', result)

              result.result1.average = Math.floor(result.result1.average / result.result1.metrics.length)
              result.result2.average = Math.floor(result.result2.average / result.result2.metrics.length)
              result.result3.average = Math.floor(result.result3.average / result.result3.metrics.length)

              this.event.sender.send('electron-msg', {
                action: 'start_finish',
                data: result,
                callback: this.msg.callback
              })
            })
          })
        })
      } else if (this.msg.urls[1] !== undefined) {
        this._callXTime('result1', this.msg.urls[0].url, () => {
          this._callXTime('result2', this.msg.urls[1].url, () => {
            console.log('finish', result)

            result.result1.average = Math.floor(result.result1.average / result.result1.metrics.length)
            result.result2.average = Math.floor(result.result2.average / result.result2.metrics.length)

            this.event.sender.send('electron-msg', {
              action: 'start_finish',
              data: result,
              callback: this.msg.callback
            })
          })
        })
      } else {
        this._callXTime('result1', this.msg.urls[0].url, () => {
          console.log('finish', result)

          result.result1.average = Math.floor(result.result1.average / result.result1.metrics.length)

          this.event.sender.send('electron-msg', {
            action: 'start_finish',
            data: result,
            callback: this.msg.callback
          })
        })
      }
    }
    // Tornado mode
    else {
      //var completedRequests = 0
      if (this.msg.urls[2] !== undefined) {
        async.times(
          nbCheckByUrl,
          (n, next) => {
            this._httpGetUrl(n, 'result1', (err, data) => {
              next(err, data)
            })
          },
          (err, data) => {
            if (cancel === true) {
              console.log('ABORTED 1 ------ CANCELLED ------')

              this.event.sender.send('electron-msg', {
                action: 'canceled_progress',
                callback: 'DashboardCtrl::cancelProgress'
              })
              return null
            }
            var average = 0
            _.forEach(data, value => {
              //result[value.name].push(value.body.time);
              //result[value.name].push(value.time_spend);
              result[value.name].metrics[value.key] = value.time_spend
              average += value.time_spend
            })

            result['result1'].average = Math.floor(average / data.length)

            console.log('finish1', result.result1)

            sleep(2000).then(() => {
              async.times(
                nbCheckByUrl,
                (n, next) => {
                  this._httpGetUrl(n, 'result2', (err, data) => {
                    next(err, data)
                  })
                },
                (err, data) => {
                  if (cancel === true) {
                    console.log('ABORTED 1 ------ CANCELLED ------')

                    this.event.sender.send('electron-msg', {
                      action: 'canceled_progress',
                      callback: 'DashboardCtrl::cancelProgress'
                    })
                    return null
                  }
                  var average = 0
                  _.forEach(data, value => {
                    //result[value.name].push(value.body.time);
                    //result[value.name].push(value.time_spend);
                    result[value.name].metrics[value.key] = value.time_spend
                    average += value.time_spend
                  })

                  result['result2'].average = Math.floor(average / data.length)

                  console.log('finish2', result.result2)

                  sleep(2000).then(() => {
                    async.times(
                      nbCheckByUrl,
                      (n, next) => {
                        this._httpGetUrl(n, 'result3', (err, data) => {
                          next(err, data)
                        })
                      },
                      (err, data) => {
                        if (cancel === true) {
                          console.log('ABORTED 1 ------ CANCELLED ------')

                          this.event.sender.send('electron-msg', {
                            action: 'canceled_progress',
                            callback: 'DashboardCtrl::cancelProgress'
                          })
                          return null
                        }
                        var average = 0
                        _.forEach(data, value => {
                          //result[value.name].push(value.body.time);
                          //result[value.name].push(value.time_spend);
                          result[value.name].metrics[value.key] = value.time_spend
                          average += value.time_spend
                        })

                        result['result3'].average = Math.floor(average / data.length)

                        console.log('finish3', result.result3)

                        this.event.sender.send('electron-msg', {
                          action: 'start_finish',
                          data: result,
                          callback: this.msg.callback
                        })
                      }
                    )
                  })
                }
              )
            })
          }
        )
      } else if (this.msg.urls[1] !== undefined) {
        async.times(
          nbCheckByUrl,
          (n, next) => {
            this._httpGetUrl(n, 'result1', (err, data) => {
              next(err, data)
            })
          },
          (err, data) => {
            if (cancel === true) {
              console.log('ABORTED 1 ------ CANCELLED ------')

              this.event.sender.send('electron-msg', {
                action: 'canceled_progress',
                callback: 'DashboardCtrl::cancelProgress'
              })
              return null
            }
            console.log('data', data)
            var average = 0
            _.forEach(data, value => {
              //result[value.name].push(value.body.time);
              //result[value.name].push(value.time_spend);
              result[value.name].metrics[value.key] = value.time_spend
              average += value.time_spend
            })

            result['result1'].average = Math.floor(average / data.length)

            console.log('finish1', result.result1)

            sleep(2000).then(() => {
              async.times(
                nbCheckByUrl,
                (n, next) => {
                  this._httpGetUrl(n, 'result2', (err, data) => {
                    next(err, data)
                  })
                },
                (err, data) => {
                  if (cancel === true) {
                    console.log('ABORTED 1 ------ CANCELLED ------')

                    this.event.sender.send('electron-msg', {
                      action: 'canceled_progress',
                      callback: 'DashboardCtrl::cancelProgress'
                    })
                    return null
                  }
                  var average = 0
                  _.forEach(data, value => {
                    //result[value.name].push(value.body.time);
                    //result[value.name].push(value.time_spend);
                    result[value.name].metrics[value.key] = value.time_spend
                    average += value.time_spend
                  })

                  result['result2'].average = Math.floor(average / data.length)

                  console.log('finish2', result.result2)

                  this.event.sender.send('electron-msg', {
                    action: 'start_finish',
                    data: result,
                    callback: this.msg.callback
                  })
                }
              )
            })
          }
        )
      } else {
        async.times(
          nbCheckByUrl,
          (n, next) => {
            this._httpGetUrl(n, 'result1', (err, data) => {
              next(err, data)
            })
          },
          (err, data) => {
            if (cancel === true) {
              console.log('ABORTED 1 ------ CANCELLED ------')

              this.event.sender.send('electron-msg', {
                action: 'canceled_progress',
                callback: 'DashboardCtrl::cancelProgress'
              })
              return null
            }
            var average = 0
            _.forEach(data, value => {
              //result[value.name].push(value.body.time);
              //result[value.name].push(value.time_spend);
              result[value.name].metrics[value.key] = value.time_spend
              average += value.time_spend
            })

            result['result1'].average = Math.floor(average / data.length)

            console.log('finish1', result.result1)

            this.event.sender.send('electron-msg', {
              action: 'start_finish',
              data: result,
              callback: this.msg.callback
            })
          }
        )
      }
    }
  }

  _callXTime(name, url, callback) {
    if (cancel === true) {
      console.log('ABORTED 1 ------ CANCELLED ------')

      this.event.sender.send('electron-msg', {
        action: 'canceled_progress',
        callback: 'DashboardCtrl::cancelProgress'
      })
      return null
    }

    var completedRequests = 0
    var requestLoop = setInterval(() => {
      console.log('Call: ' + url)
      var start = new Date()
      var req = request(
        {
          url: url,
          method: 'GET',
          timeout: this.timeout,
          followRedirect: true,
          maxRedirects: 10,
          /*headers: {
                        'Cookie': 'connect.sid=s%3A2METvTZ7cA2lQolQzlsqpDhtx7KfClop.xnJB0%2ByYeCCruIz36KuIpf1N4CTLx7OYf6hsPkrzdEQ; token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiIzOGM2Y2Y5MC04NzIyLTExZTYtOTVhMi1mM2E0MWIzM2M1ZDIiLCJyb2xlIjoidXNlciIsImlhdCI6MTQ4Njc1OTAyMiwiZXhwIjoxNTE4Mjk1MDIyfQ.WvTvTXnps24uaz9pALat96BHKGzAwqQyvSSw85nlPZM; gsScrollPos=; csrfToken=DoipwUjiCQN2CxQ4GojGhJisJ8p8RSGobmpIG8zywDO7B3o/9jOfmRfN4JDVgziSyiTa3PdiR4eXywDho5Z28A==; XSRF-TOKEN=2VlVLHTIM7W0uBsbwKDP7PcQZOVsigjVQVy%2BE%3D; io=qWeRpHqa3-1vI-F5AAAA',
                        'X-XSRF-TOKEN': '2VlVLHTIM7W0uBsbwKDP7PcQZOVsigjVQVy+E='
                    },*/
          // The below parameters are specific to request-retry
          maxAttempts: this.maxAttempts, // (default) try 5 times
          retryDelay: this.retryDelay, // (default) wait for 5s before trying again
          retryStrategy: request.RetryStrategies.HTTPOrNetworkError // (default) retry on 5xx or network errors
          //agent:false
          //time : true
        },
        (error, response, body) => {
          //if(response) {
          // For progress bar
          this.event.sender.send('electron-msg', {
            action: 'start_progress',
            data: completedRequests,
            callback: this.msg.callbackProgress
          })

          if (response !== undefined && response.attempts !== undefined) {
            console.log('The number of request attempts: ' + response.attempts)
          } else {
            console.log('The number of request attempts (without response)')
          }

          if (!error && (parseInt(response.statusCode) === 200 || parseInt(response.statusCode) === 304)) {
            console.log('sucess! (' + completedRequests + ')')
            //var time_spend = response.elapsedTime;
            var time_spend = new Date() - start
            if (body.substr(0, 8) === '{"time":') {
              var bodyJson = JSON.parse(body)
              time_spend = bodyJson.time
            }

            result[name].metrics[completedRequests] = time_spend
            result[name].average += time_spend
          } else {
            //console.log('response', response);
            //return console.log('error', error);
            result[name].metrics[completedRequests] = 0
            result[name].average += 0
          }
          completedRequests++
          if (completedRequests === nbCheckByUrl || cancel === true) {
            clearInterval(requestLoop)
            if (callback !== undefined) {
              callback()
            }
          }
          //}
        }
      )
      if (cancel === true) {
        console.log('ABORTED 2 ------ CANCELLED ------')
        req.abort()
        this.event.sender.send('electron-msg', {
          action: 'canceled_progress',
          callback: 'DashboardCtrl::cancelProgress'
        })
      }
      req.end()
    }, 1000)
  }

  _httpGetUrl(n, name, callback) {
    if (cancel === true) {
      console.log('ABORTED 1 ------ CANCELLED ------')

      this.event.sender.send('electron-msg', {
        action: 'canceled_progress',
        callback: 'DashboardCtrl::cancelProgress'
      })
      return null
    }

    console.log('httpGetUrl', name)
    var url = null
    //var name = null;
    /*if(n < nbCheckByUrl) {
                url = msg.url1;
                //name = 'result1';
                //completedRequests = n;
            }
            else {
                url = msg.url2;
                //name = 'result2';
                //completedRequests = n - (nbCheckByUrl/2);
            }*/
    if (name === 'result1') {
      url = this.msg.urls[0].url
    } else if (name === 'result2' && this.msg.urls[1] !== undefined) {
      url = this.msg.urls[1].url
    } else if (name === 'result3' && this.msg.urls[2] !== undefined) {
      url = this.msg.urls[2].url
    }
    console.log('httpGetUrl Call: ' + url)
    var start = new Date()
    var req = request(
      {
        url: url,
        method: 'GET',
        timeout: this.timeout,
        followRedirect: true,
        maxRedirects: 10,
        /*headers: {
                    'Cookie': 'connect.sid=s%3A2METvTZ7cA2lQolQzlsqpDhtx7KfClop.xnJB0%2ByYeCCruIz36KuIpf1N4CTLx7OYf6hsPkrzdEQ; token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiIzOGM2Y2Y5MC04NzIyLTExZTYtOTVhMi1mM2E0MWIzM2M1ZDIiLCJyb2xlIjoidXNlciIsImlhdCI6MTQ4Njc1OTAyMiwiZXhwIjoxNTE4Mjk1MDIyfQ.WvTvTXnps24uaz9pALat96BHKGzAwqQyvSSw85nlPZM; gsScrollPos=; csrfToken=DoipwUjiCQN2CxQ4GojGhJisJ8p8RSGobmpIG8zywDO7B3o/9jOfmRfN4JDVgziSyiTa3PdiR4eXywDho5Z28A==; XSRF-TOKEN=2VlVLHTIM7W0uBsbwKDP7PcQZOVsigjVQVy%2BE%3D; io=qWeRpHqa3-1vI-F5AAAA',
                    'X-XSRF-TOKEN': '2VlVLHTIM7W0uBsbwKDP7PcQZOVsigjVQVy+E='
                },*/
        // The below parameters are specific to request-retry
        maxAttempts: this.maxAttempts, // (default) try 5 times
        retryDelay: this.retryDelay, // (default) wait for 5s before trying again
        retryStrategy: request.RetryStrategies.HTTPOrNetworkError // (default) retry on 5xx or network errors
        //agent:false
        //time : true
        //json: true
      },
      (error, response, body) => {
        if (cancel === true) {
          console.log('ABORTED 1 ------ CANCELLED ------')

          this.event.sender.send('electron-msg', {
            action: 'canceled_progress',
            callback: 'DashboardCtrl::cancelProgress'
          })
          return null
        }
        /*if(error) {
                  console.error(error);
                }
                else if(response) {*/
        // For progress bar
        this.event.sender.send('electron-msg', {
          action: 'start_progress',
          data: '1',
          callback: this.msg.callbackProgress
        })

        if (response !== undefined && response.attempts !== undefined) {
          console.log('The number of request attempts: ' + response.attempts)
        } else {
          console.log('The number of request attempts (without response)')
        }

        if (!error && (response.statusCode == 200 || response.statusCode == 304)) {
          var time_spend = new Date() - start
          if (body.substr(0, 8) === '{"time":') {
            var bodyJson = JSON.parse(body)
            time_spend = bodyJson.time
          }
          callback(error, {
            key: n,
            name: name,
            time_spend: time_spend
          })
        } else {
          //return console.log('error', error);
          callback(undefined, {
            key: n,
            name: name,
            time_spend: 0
          })
        }
        //}
      }
    )
    if (cancel === true) {
      console.log('ABORTED 2 ------ CANCELLED ------')
      req.abort()
      this.event.sender.send('electron-msg', {
        action: 'canceled_progress',
        callback: 'DashboardCtrl::cancelProgress'
      })
    }
    req.end()
  }
}

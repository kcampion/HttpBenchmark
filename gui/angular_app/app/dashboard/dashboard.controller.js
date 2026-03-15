app.controller('DashboardCtrl', function($rootScope, $scope, ipc) {
  console.log('** DashboardCtrl')

  this.working = false
  this.nbCheck = 10
  this.tornado = true
  this.listUrlToTest = []

  this.loadDropdown = () => {
    $('#nb_check.ui.dropdown').dropdown('set selected', this.nbCheck)
    $('#nb_check.ui.dropdown').dropdown('setting', 'onChange', (value, text) => {
      this.nbCheck = parseInt(value)

      ipc.send({
        action: 'add_analytic_event',
        evCategory: 'Action',
        evAction: 'click_select',
        evLabel: 'nb_check',
        evValue: this.nbCheck
      })
    })
  }

  $scope.$watch(
    () => this.tornado,
    (newValue, oldValue) => {
      if (newValue !== oldValue) {
        ipc.send({
          action: 'add_analytic_event',
          evCategory: 'Action',
          evAction: 'click_switch',
          evLabel: 'tornado',
          evValue: newValue
        })
      }
    }
  )

  $scope.$watch(
    () => this.listUrlToTest[0],
    newValue => {
      if (newValue !== undefined && newValue !== '') {
        this.listUrlToTest[0].url = this.listUrlToTest[0].url.replace(' ', '-')

        if (this.listUrlToTest[0].url.substr(0, 4) !== 'http') {
          this.listUrlToTest[0].url = 'http://' + this.listUrlToTest[0].url
        }
      }
    }
  )

  $scope.$watch(
    () => this.listUrlToTest[1],
    newValue => {
      if (newValue !== undefined && newValue !== '') {
        this.listUrlToTest[1].url = this.listUrlToTest[1].url.replace(' ', '-')

        if (this.listUrlToTest[1].url.substr(0, 4) !== 'http') {
          this.listUrlToTest[1].url = 'http://' + this.listUrlToTest[1].url
        }
      }
    }
  )

  $scope.$watch(
    () => this.listUrlToTest[2],
    newValue => {
      if (newValue !== undefined && newValue !== '') {
        this.listUrlToTest[2].url = this.listUrlToTest[2].url.replace(' ', '-')

        if (this.listUrlToTest[2].url.substr(0, 4) !== 'http') {
          this.listUrlToTest[2].url = 'http://' + this.listUrlToTest[2].url
        }
      }
    }
  )

  $scope.$watch(
    () => this.listUrlToTest[3],
    newValue => {
      if (newValue !== undefined && newValue !== '') {
        this.listUrlToTest[3].url = this.listUrlToTest[3].url.replace(' ', '-')

        if (this.listUrlToTest[3].url.substr(0, 4) !== 'http') {
          this.listUrlToTest[3].url = 'http://' + this.listUrlToTest[3].url
        }
      }
    }
  )

  $scope.$watch(
    () => this.listUrlToTest[4],
    newValue => {
      if (newValue !== undefined && newValue !== '') {
        this.listUrlToTest[4].url = this.listUrlToTest[4].url.replace(' ', '-')

        if (this.listUrlToTest[4].url.substr(0, 4) !== 'http') {
          this.listUrlToTest[4].url = 'http://' + this.listUrlToTest[4].url
        }
      }
    }
  )

  $rootScope.listUrlToTestSize = 0
  $scope.$watch(
    () => this.listUrlToTest.length,
    newValue => {
      if (newValue !== undefined) {
        $rootScope.listUrlToTestSize = newValue
      }
    }
  )

  this.labels = null
  this.colors = []

  this.$progress = $('.ui.progress')

  this.doResizeWindowHeight = function() {
    ipc.send({
      action: 'resize_height',
      nbUrls: this.listUrlToTest.length,
      isGraphDisplayed: this.labels === null ? false : true
    })
  }

  // To force the config of debug
  // $rootScope.conf_shared doesn't exists after compilation => ???
  if ($rootScope.conf_shared === undefined) {
    $rootScope.conf_shared = {}
    $rootScope.conf_shared.debug = false /// NONONONO
  }

  if ($rootScope.conf_shared.debug === true) {
    this.listUrlToTest.push({
      label: 'Test1',
      url: 'https://google.fr',
      color: 'blue'
    })
    this.listUrlToTest.push({
      label: 'Test2',
      url: 'https://google.ca',
      color: 'pink'
    })
    this.listUrlToTest.push({
      label: 'Test3',
      url: 'https://google.com',
      color: 'orange'
    })
    this.listUrlToTest.push({
      label: 'Test4',
      url: 'https://google.it',
      color: 'orange'
    })
    this.listUrlToTest.push({
      label: 'Test5',
      url: 'https://google.uk',
      color: 'orange'
    })

    /*this.listUrlToTest.push({label: 'Test1', url: 'http://www.qwestion.fr', color: 'blue'});
        this.listUrlToTest.push({label: 'Test2', url: 'https://prod.qwestion.fr', color: 'pink'});*/

    this.doResizeWindowHeight()

    /*this.listUrlToTest[0] = {
          label: 'Php 5.6 + Apache',
          url: 'http://localhost:7004/v1/57327f70-b714-4fca-81de-66d147118267/55',
          color: 'orange'
        };*/
  } else {
    this.listUrlToTest.push({
      label: '',
      url: '',
      color: 'blue'
    })
  }

  this.addUrlToTest = function() {
    /*if ($rootScope.conf_shared.debug === true) {
          // For test
          if (this.getRealArrayLength(this.listUrlToTest) === 1) {
            this.listUrlToTest.push({
              label: 'Php 7.1 + Apache',
              url: 'http://localhost:7005/v1/57327f70-b714-4fca-81de-66d147118267/55',
              color: 'pink'
            });
          }
          else {
            if (this.listUrlToTest[1].color === 'blue') {
              this.listUrlToTest.push({
                label: 'Php 7.1 + Apache',
                url: 'http://localhost:7005/v1/57327f70-b714-4fca-81de-66d147118267/55',
                color: 'pink'
              });
            }
            else {
              this.listUrlToTest.push({
                label: 'Php 7.1 + Nginx/Fpm',
                url: 'http://localhost:7006/v1/57327f70-b714-4fca-81de-66d147118267/55',
                color: 'blue'
              });
            }
          }
        }
        else {*/
    if (this.listUrlToTest.length === 1) {
      this.listUrlToTest.push({
        label: '',
        url: '',
        color: 'pink'
      })
    } else {
      this.listUrlToTest.push({
        label: '',
        url: '',
        color: 'orange'
      })
    }
    //}

    this.doResizeWindowHeight()
  }

  this.getRealArrayLength = function(myArray) {
    var count = 0
    myArray.forEach(function() {
      ++count
    })
    return count
  }

  this.removeUrlToTest = function(position) {
    console.log('removeUrlToTest')

    this.listUrlToTest.splice(position, 1)

    //delete this.listUrlToTest[position];
    //this.listUrlToTest.splice(position+1, 1);
    console.log(this.listUrlToTest)

    this.doResizeWindowHeight()
  }

  this.submitForm = isValid => {
    console.log('clicked on submit button')
    if (isValid) {
      ipc.send({
        action: 'reset_cancel',
        callback: 'DashboardCtrl::doSubmit'
      })

      this.working = true

      $('.ui.progress').progress({
        total: this.nbCheck * this.getRealArrayLength(this.listUrlToTest)
      })

      this.$progress.progress('reset')
    }
  }

  $rootScope.$on('DashboardCtrl::doSubmit', (event, args) => {
    console.log('** DashboardCtrl::doSubmit', args)

    ipc.send({
      action: 'start',
      urls: this.listUrlToTest,
      tornado: this.tornado,
      nb_check: this.nbCheck,
      callback: 'DashboardCtrl::getResults',
      callbackProgress: 'DashboardCtrl::setProgress'
    })
  })

  this.doCancel = () => {
    //$('.ui.progress').progress('remove active');
    /*$rootScope.safeApply(() => {
            this.working = false;
        });*/
    ipc.send({
      action: 'cancel',
      callback: 'DashboardCtrl::cancelProgress'
    })
    //@todo: add analytics
    /*$rootScope.safeApply(() => {
            this.working = false;
        });*/
  }

  $rootScope.$on('DashboardCtrl::setProgress', (event, args) => {
    console.log('** DashboardCtrl::setProgress', args)

    this.$progress.progress('increment')
  })

  $rootScope.$on('DashboardCtrl::cancelProgress', (event, args) => {
    console.log('** DashboardCtrl::cancelProgress', args)

    //this.$progress.progress('remove active');
    $rootScope.safeApply(() => {
      this.working = false
    })
  })

  $rootScope.$on('DashboardCtrl::getResults', (event, args) => {
    console.log('** DashboardCtrl::getResults', args)

    /*$rootScope.safeApply(function () {
          $scope.list = $rootScope.api_structure;
        });*/

    $rootScope.safeApply(() => {
      this.working = false

      // Default colors are
      // #005fff blue => rgba(0,95,255,1)
      // #ff00bf pink => rgba(255,0,191,1)
      // #ff7d00 orange => rgba(255,125,0,1)
      var defaultOrderColor = {
        '1': 'rgba(0,95,255,opacity)',
        '2': 'rgba(255,0,191,opacity)',
        '3': 'rgba(255,125,0,opacity)'
      }

      this.labels = _.range(1, args.result1.metrics.length + 1)

      if (this.listUrlToTest.length === 1) {
        // No need to order because it's alone
        var keysSorted = ['1']

        this.series = [this.listUrlToTest[parseInt(keysSorted[0]) - 1].label]

        this.data = [args['result' + keysSorted[0]].metrics]

        this.colors = [defaultOrderColor[keysSorted[0]].replace('opacity', '1')]
      } else if (this.listUrlToTest.length === 2) {
        // Order the lines to prevent the order problem
        var orderAverage = {
          '1': args.result1.average,
          '2': args.result2.average
        }
        var keysSorted = Object.keys(orderAverage).sort(function(a, b) {
          return orderAverage[a] - orderAverage[b]
        })

        this.series = [
          this.listUrlToTest[parseInt(keysSorted[0]) - 1].label,
          this.listUrlToTest[parseInt(keysSorted[1]) - 1].label
        ]

        this.data = [args['result' + keysSorted[0]].metrics, args['result' + keysSorted[1]].metrics]

        this.colors = [
          defaultOrderColor[keysSorted[0]].replace('opacity', '1'),
          defaultOrderColor[keysSorted[1]].replace('opacity', '0.5')
        ]
      } else if (this.listUrlToTest.length === 3) {
        // Order the lines to prevent the order problem
        var orderAverage = {
          '1': args.result1.average,
          '2': args.result2.average,
          '3': args.result3.average
        }
        var keysSorted = Object.keys(orderAverage).sort(function(a, b) {
          return orderAverage[a] - orderAverage[b]
        })

        this.series = [
          this.listUrlToTest[parseInt(keysSorted[0]) - 1].label,
          this.listUrlToTest[parseInt(keysSorted[1]) - 1].label,
          this.listUrlToTest[parseInt(keysSorted[2]) - 1].label
        ]

        this.data = [
          args['result' + keysSorted[0]].metrics,
          args['result' + keysSorted[1]].metrics,
          args['result' + keysSorted[2]].metrics
        ]

        this.colors = [
          defaultOrderColor[keysSorted[0]].replace('opacity', '1'),
          defaultOrderColor[keysSorted[1]].replace('opacity', '0.5'),
          defaultOrderColor[keysSorted[2]].replace('opacity', '0.3')
        ]
      }

      console.log('keysSorted', keysSorted)
      console.log('this.series', this.series)
      console.log('this.data', this.data)

      /*$scope.onClick = function (points, evt) {
                console.log(points, evt);
            };*/
      /*$scope.datasetOverride = [{
                yAxisID: 'y-axis-1'
            }, {
                yAxisID: 'y-axis-2'
            }];*/
      this.options = {
        //chartColors: ['#803690', '#46BFBD', '#5065c9'],
        //responsive: true,
        /*title: {
                    display: true,
                    text: 'Custom Chart Title'
                },*/
        legend: {
          display: false
        },
        elements: {
          line: {
            tension: 0.4, // default value is 0.4
            fill: true
          }
        },
        scales: {
          yAxes: [
            {
              ticks: {
                beginAtZero: true,
                suggestedMax: 100
                //max: 1000,
                //min: 0,
                //stepSize: 0.5
              }
            }
          ]
        }
      }

      this.doResizeWindowHeight()

      // Chart bar
      /*if(args.result3.length > 0) {
                $scope.chartLabels = ['1'];
                $scope.chartSeries = [this.label1, this.label2, this.label3];

                $scope.chartData = [
                    [65],
                    [28],
                    [45]
                ];
            }
            else if(args.result2.length > 0) {
                $scope.chartLabels = ['1'];
                $scope.chartSeries = [this.label1, this.label2];

                $scope.chartData = [
                    [this.doCalcAverage(args.result1)],
                    [this.doCalcAverage(args.result2)]
                ];

                $scope.chartOptions = {
                    legend: {
                        display: false
                    },
                    scales: {
                        yAxes: [{
                            ticks: {
                                beginAtZero:true,
                                suggestedMax: 100,
                                //max: 1000,
                                //min: 0,
                                //stepSize: 0.5
                            }
                        }]
                    }
                };
            }*/
    })
  })

  /*this.doCalcAverage = function(tab) {
        var total = 0;
        for(var i = 0; i < tab.length; i++) {
            total+= tab[i];
        }
        return total/tab.length;
    }*/
})

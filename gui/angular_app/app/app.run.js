app.run(function ($rootScope, $state, ipc) {
    console.log('app.run');

    window.onerror = function (error, url, line) {
        ipc.send('electron-msg', {
            action: 'errorInWindow',
            data: error
        });
    };

    //listen for host messages
    $rootScope.$on('electron-msg', function (evt, data) {
        console.log('@@ message from host with ' + data.action + ':', data);

        if (data.action === 'share_data') {
            $rootScope.conf_shared = data.data.conf_shared;
            $rootScope.pkg = data.data.pkg;
        } else if (data.action === 'start_finish' || data.action === 'start_progress') {

            /*request(data.url1, function (error, response, body) {
                if (!error && response.statusCode == 200) {
                    //console.log(body) // Show the HTML for the Google homepage.
                    result.url1.push(body);
                }
            });*/

            $rootScope.$broadcast(data.callback, data.data);

            //$state.go('app.dashboard');
        }
        /*else if (data.action === 'get_calls') {
            $rootScope.api_structure = {};
            $rootScope.api_structure.groups = [];
            $rootScope.api_structure.groups[0] = {name:"uncategorized", calls:[]};

            angular.forEach(data.groups, function(value, key) {
                var groupsKey = $rootScope.api_structure.groups.length;
                $rootScope.api_structure.groups[groupsKey] = {name:value.name};
                $rootScope.api_structure.groups[groupsKey].calls = [];

                angular.forEach(data.calls, function(valueB, keyB) {
                    if(value.id === valueB.group_id) {
                        $rootScope.api_structure.groups[groupsKey].calls.push(valueB);
                    }
                    else if(valueB.group_id === null) {
                      $rootScope.api_structure.groups[0].calls.push(valueB);
                    }
                });
            });

            //console.log('$rootScope.api_structure', $rootScope.api_structure);
            $rootScope.$broadcast(data.callback);
        }*/
        else if (data.callback !== undefined) {
            $rootScope.$broadcast(data.callback);
        } else {
            $rootScope.$broadcast(data.action, data.message);
        }
    });

    $rootScope.$state = $state;
    //$rootScope.env = env;
    //$rootScope.token = cache.getAccessToken();

    // Redirect to login if route requires auth and you're not logged in
    $rootScope.$on('$stateChangeStart', function (event, next) {
        console.log('#### $stateChangeStart ############################################################');
        console.log('URL: ' + next.url);
        //console.log(next);
        $rootScope.url = next.url;
        $rootScope.ctrl_name = next.name;
        /*Auth.isLoggedInAsync(function(loggedIn) {
          if (next.authenticate && !loggedIn) {
              event.preventDefault();
            //$location.path('/login');
            $state.go('app.login');
          }
        });*/
        //Auth.isLoggedIn(function (loggedIn) {
        //console.log('---- $stateChangeStart Auth.isLoggedIn');
        //console.log(next);

        //});

        /*if($localStorage.token !== undefined) {
          $rootScope.token = $localStorage.token;
        }
        else if(next.name !== 'app.login') {
          delete $rootScope.token;
          delete $localStorage.token;
          $state.go('app.login');
        }*/
    });

    $rootScope.$on('$stateChangeSuccess', function (event, toState, toParams, fromState, fromParams) {
        console.log('### $stateChangeSuccess: ' + toState.name);

        /*if (toState.name !== 'app.login') {

          if($rootScope.token === undefined) {
            $state.go('app.login');
          }
        }*/
    });

    $rootScope.safeApply = function (fn) {
        var phase = this.$root.$$phase;
        if (phase == '$apply' || phase == '$digest') {
            if (fn && (typeof (fn) === 'function')) {
                fn();
            }
        } else {
            this.$apply(fn);
        }
    };
});
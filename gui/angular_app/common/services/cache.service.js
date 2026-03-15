'use strict';

app.service('cache', function($rootScope, $localStorage, $cookies) {
    var local_storage_v = 'v'+local_storage_version;
    var debug = false;

    var datastore = $localStorage;

    this.get = function(key) {
        if(debug === true) log_spe('cache.get: '+key, 'CACHE', 'blue_light2');
        if(datastore.registry !== undefined && datastore.registry[local_storage_v] !== undefined && datastore.registry[local_storage_v][key] !== undefined) {
            return datastore.registry[local_storage_v][key];
        }
        return false;
    };

    this.set = function(key, value) {
        if(debug === true) log_spe('cache.set: '+key, 'CACHE', 'blue_light2');
        if(datastore.registry === undefined) {
            datastore.registry = {};
        }
        if(datastore.registry[local_storage_v] === undefined) {
            datastore.registry[local_storage_v] = {};
        }
        if(datastore.registry[local_storage_v][key] === undefined) {
            datastore.registry[local_storage_v][key] = null;
        }
        datastore.registry[local_storage_v][key] = value;
        return true;
    };

    this.remove = function(key) {
        if(debug === true) log_spe('cache.remove: '+key, 'CACHE', 'blue_light2');
        if(datastore.registry !== undefined && datastore.registry[local_storage_v] !== undefined && datastore.registry[local_storage_v][key] !== undefined) {
            delete datastore.registry[local_storage_v][key];
            return true;
        }
        return false;
    };

    // ACCESS TOKEN
    this.setAccessToken = function(token) {
        if(debug === true) log_spe('cache.setAccessToken: '+token, 'CACHE', 'blue_light2');
        // Pour ancienne version typeof datastore.accessToken === 'string'
        // Supprimer une fois tout le monde passé à la dernière version
        if(datastore.accessToken === undefined || (datastore.accessToken !== undefined && typeof datastore.accessToken !== 'object')) {
            datastore.accessToken = {};
        }
        if(datastore.accessToken[local_storage_v] === undefined) {
            datastore.accessToken[local_storage_v] = {};
        }

        // Remove "" around the token
        /*if(token.substring(0,1) == '"' && token.slice(-1) == '"') {
            token = token.substring(1).slice(0,-1);
        }*/

        datastore.accessToken[local_storage_v] = token;
    };
    this.getAccessToken = function() {
        if(debug === true)  {
            log_spe('cache.getAccessToken', 'CACHE', 'blue_light2');
            //log(datastore);
            if(datastore.accessToken !== undefined) log(datastore.accessToken.v1);
        }

        if(datastore.accessToken !== undefined && datastore.accessToken[local_storage_v] !== undefined) {
            /*if(debug === true)  {
                log_spe('cache.getAccessToken found', 'CACHE', 'blue_light2');
                log(datastore.accessToken[local_storage_v]);
            }*/
            return datastore.accessToken[local_storage_v];
        }
        else if($cookies.get('token')) {
            var token = $cookies.get('token');
            this.setAccessToken(token);
            return token;
        }
        return false;
    };
    this.removeAccessToken = function() {
        if(debug === true)  {
            log_spe('cache.removeAccessToken', 'CACHE', 'blue_light2');
            log(datastore);
            log(datastore.accessToken);
        }

        if(datastore.accessToken !== undefined && datastore.accessToken[local_storage_v] !== undefined) {
            delete datastore.accessToken;
            return true;
        }
        return false;
    };

    // LOGIN INFO


    /* RETURN HTTP
    {
        "kind": "plus#person",
        "etag": "\"4OZ_Kt6ujOh1jaML_U6RM6APqoE/4Hc3Hf79OoLxCg-LtB0wcSbwsI4\"",
        "gender": "male",
        "emails": [
            {
                "value": "kevin@insyders.com",
                "type": "account"
            }
        ],
        "objectType": "person",
        "id": "115041401536945248556",
        "displayName": "Kevin Campion",
        "name": {
            "familyName": "Campion",
            "givenName": "Kevin"
        },
        "url": "https://plus.google.com/115041401536945248556",
        "image": {
            "url": "https://lh6.googleusercontent.com/-S6zujvZ4OE0/AAAAAAAAAAI/AAAAAAAAAF0/Pc243kWowdA/photo.jpg?sz=50",
            "isDefault": false
        },
        "isPlusUser": true,
        "projectdByCount": 0,
        "verified": false,
        "cover": {
            "layout": "banner",
            "coverPhoto": {
                "url": "https://lh3.googleusercontent.com/NaAcQNB-KP-pfT-FB03rx6keXbMS0h2J20qvWnbMRP_pG0MHnNCKY9lPi1P7EhT6cCU=s630-fcrop64=1,20232ee7dfa3d117",
                "height": 626,
                "width": 940
            },
            "coverInfo": {
                "topImageOffset": 0,
                "leftImageOffset": 0
            }
        },
        "project": "insyders.com"
    }
     */
    this.setLoginInfosFromGoogle = function(data) {
        console.log(data);

        var email = null;
        var name = null;
        var avatar_url = null;
        var firstname = null;
        var lastname = null;

        if(data.emails !== undefined && data.emails[0] !== undefined) {
            email = data.emails[0].value;
        }
        else if(data.email !== undefined) {
            email = data.email;
        }

        if(data.displayName !== undefined) {
            name = data.displayName;
        }
        else if(data.name !== undefined) {
            name = data.name;
        }

        if(data.image !== undefined && data.image.url !== undefined) {
            avatar_url = data.image.url;
        }
        else if(data.avatar_url !== undefined) {
            avatar_url = data.avatar_url;
        }

        if(data.firstname !== undefined) {
            firstname = data.firstname;
        }
        if(data.lastname !== undefined) {
            lastname = data.lastname;
        }

        var tab = {
            id: data.id,
            email: email,
            google_login_id: data.google_login_id,
            name: name,
            avatar_url: avatar_url,
            firstname: firstname,
            lastname: lastname
        };

        this.setLoginInfos(tab);
    };

    this.setLoginInfosFromFakeGoogle = function(data) {
        var tab = {
            email: data.email,
            google_login_id: data.id,
            name: data.displayName,
            avatar_url: data.avatar_url,
            last_project_id: data.last_project_id
        };

        this.setLoginInfos(tab);
    };

    this.setLoginInfosFromCredential = function(email) {
        var tab = {
            email: email
        };

        this.setLoginInfos(tab);
    };

    this.setLoginInfo = function(key, value) {
        if(debug === true) log_spe('cache.setLoginInfo: '+key, 'CACHE', 'blue_light2');
        if(datastore.loginInfo === undefined) {
            datastore.loginInfo = {};
        }
        if(datastore.loginInfo[local_storage_v] === undefined) {
            datastore.loginInfo[local_storage_v] = {};
        }

        if(datastore.loginInfo[local_storage_v][key] === undefined) {
            datastore.loginInfo[local_storage_v][key] = {};
        }

        datastore.loginInfo[local_storage_v][key] = value;
    };

    this.isLogged = function() {
        if(debug === true) log_spe('cache.isLogged:', 'CACHE', 'blue_light2');

        if(datastore.loginInfo !== undefined && datastore.loginInfo[local_storage_v] !== undefined) {
            return true;
        }
        return false;
    };

    this.getLoginInfo = function(key) {
        if(debug === true) log_spe('cache.getLoginInfo: '+key, 'CACHE', 'blue_light2');

        if(datastore.loginInfo !== undefined && datastore.loginInfo[local_storage_v] !== undefined && datastore.loginInfo[local_storage_v][key] !== undefined) {
            return datastore.loginInfo[local_storage_v][key];
        }
        else if(key === 'last_project_id' && $cookies.get('last_project_id')) {
            var last_project_id = $cookies.get('last_project_id');
            this.setLoginInfo('last_project_id', last_project_id);
            return last_project_id;
        }
        return false;
    };

    this.setLoginInfos = function(data) {
        if(debug === true)  {
            log_spe('cache.setLoginInfos', 'CACHE', 'blue_light2');
            log(data);
        }
        if(datastore.loginInfo === undefined) {
            datastore.loginInfo = {};
        }
        if(datastore.loginInfo[local_storage_v] === undefined) {
            datastore.loginInfo[local_storage_v] = {};
        }

        datastore.loginInfo[local_storage_v] = data;
    };
    this.getLoginInfos = function() {
        if(debug === true) log_spe('cache.getLoginInfos', 'CACHE', 'blue_light2');

        if(datastore.loginInfo !== undefined && datastore.loginInfo[local_storage_v] !== undefined) {
            return datastore.loginInfo[local_storage_v];
        }
        return false;
    };
    this.removeLoginInfos = function() {
        if(debug === true)  {
            log_spe('cache.removeLoginInfos', 'CACHE', 'blue_light2');
            log(datastore);
            log(datastore.accessToken);
        }

        if(datastore.loginInfo !== undefined && datastore.loginInfo[local_storage_v] !== undefined) {
            delete datastore.loginInfo;
            return true;
        }
        return false;
    };
});

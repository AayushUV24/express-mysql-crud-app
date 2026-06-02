require("dotenv").config();
const { faker } = require('@faker-js/faker');
const mysql = require('mysql2');
const express = require('express');
const uuid = require('uuid');
const path = require('path');
const methodOverride = require("method-override");
const app = express();

app.use(methodOverride("_method"));
app.use(express.urlencoded({extended:true}));
// app.use(express.json);

app.set("view engine","ejs");
app.set("views",path.join(__dirname,"/views"));

// Making connection 
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: process.env.DB_PASSWORD,
    database: 'delta_app'
});

let getuser = () =>{
    return [
        faker.string.uuid(),
        faker.internet.username(),
        faker.internet.email(),
        faker.internet.password()
    ];
}

// Home Route
app.get("/", (req,res) => {
    let q =`select count(*) from user`;
    try{
        connection.query(q,(err,result) => {
        if(err) throw err;
        let count = result[0]["count(*)"];
        res.render("home.ejs",{ count });
        });
    }catch(err){
        console.log(err);
        res.send("Some error occured");
    }
});  

// Show Route
app.get("/user",(req,res) => {
    let q = `select * from user`;
    try{
        connection.query(q,(err,users) => {
        if(err) throw err;
        res.render("Showuser.ejs",{users});
        });
    }catch(err){
        console.log(err);
        res.send("Some error occured");
    }
});

//Edit Route
app.get("/user/:id/edit",(req,res) => {
    let {id} = req.params;
    let q = `select * from user where id = '${id}'`;
    try{
        connection.query(q,(err,result) => {
        if(err) throw err;
        let user = result[0];
        res.render("edit.ejs",{user});
        });
    }catch(err){
        console.log(err);
        res.send("Some error occured");
    }
});

// Update Route(DB)
app.patch("/user/:id",(req,res) => {
    let {id} = req.params;
    let {password:formpass,username:newUsername} = req.body;
    let q = `select * from user where id = '${id}'`;
    try{
        connection.query(q,(err,result) => {
        if(err) throw err;
        let user = result[0];
        if(formpass != user.password){
           res.send("Wrong Password");
        }
        else{
            let q2 = `update user set username = '${newUsername}' where id = '${id}'`;
            connection.query(q2,(err,result) => {
               if(err) throw err;
               res.redirect('/user');
            });
        }
        });
    }catch(err){
        console.log(err);
        res.send("Some error occured");
    }
});

// Show Add User Form
app.get("/user/new", (req, res) => {
    res.render("new.ejs");
});

// Add User to database
app.post("/user", (req, res) => {
    let id = uuid.v4();
    let { username, email, password } = req.body;
    let q = `INSERT INTO user(id, username, email, password) VALUES (?, ?, ?, ?)`;
    try{
        connection.query(q,[id, username, email, password],(err, result) => {
        if(err) throw err;
        // res.render("new.ejs",{user});
        res.redirect("/user");
        });
    }catch(err){
        console.log(err);
        res.send("Some error occured");
    }
});

// Show Delete Form
app.get("/user/:id/delete", (req, res) => {
    let { id } = req.params;

    let q = `SELECT * FROM user WHERE id = ?`;

    connection.query(q, [id], (err, result) => {
        if (err) {
            console.log(err);
            return res.send("Some error occurred");
        }

        let user = result[0];
        res.render("delete.ejs", { user });
    });
});

// delete users
app.delete("/user/:id", (req, res) => {
    let { id } = req.params;
    let { email, password } = req.body;

    let q = `SELECT * FROM user WHERE id = ?`;

    connection.query(q, [id], (err, result) => {
        if (err) {
            console.log(err);
            return res.send("Some error occurred");
        }
        let user = result[0];
        if (!user) {
            return res.send("User not found");
        }
        if (email !== user.email || password !== user.password) {
            return res.send("Invalid Email or Password");
        }
        let q2 = `DELETE FROM user WHERE id = ?`;
        connection.query(q2, [id], (err, result) => {
            if (err) {
                console.log(err);
                return res.send("Some error occurred");
            }

            res.redirect("/user");
        });
    });
});

app.listen("8080",() => {
    console.log("server is listening t0 port : 8080");
})



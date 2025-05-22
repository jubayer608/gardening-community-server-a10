require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const app = express();
const port = process.env.PORT || 3000;

// middleware
app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.akopiuj.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();

    const gardenerCollection = client
      .db("gardenCommunity")
      .collection("gardeners");
    const tipsCollection = client.db("gardenCommunity").collection("tips");

    app.get("/gardeners", async (req, res) => {
      const result = await gardenerCollection.find().toArray();
      res.send(result);
    });

    app.get("/gardeners/active", async (req, res) => {
      const result = await gardenerCollection
        .find({ status: "active" })
        .limit(6)
        .toArray();
      res.send(result);
    });

    app.get("/tips", async (req, res) => {
      const result = await tipsCollection.find().toArray();
      res.send(result);
    });

    app.get("/tips/by-user", async (req, res) => {
      const email = req.query.email;
      const result = await tipsCollection.find({ email }).toArray();
      res.send(result);
    });

    app.get("/tips/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await tipsCollection.findOne(query);
      res.send(result);
    });

    app.get("/tips/difficulty", async (req, res) => {
      const difficulty = req.query.difficulty;
      const query = difficulty ? { difficulty } : {};
      const result = await tipsCollection.find(query).toArray();
      res.send(result);
    });

    app.post("/tips", async (req, res) => {
      const tip = req.body;
      const result = await tipsCollection.insertOne(tip);
      res.send(result);
    });

    app.put("/tips/:id", async (req, res) => {
      const id = req.params.id;
      const updatedTip = req.body;

      const updateDoc = {
        $set: {
          title: updatedTip.title,
          plantType: updatedTip.plantType,
          difficulty: updatedTip.difficulty,
          description: updatedTip.description,
          image: updatedTip.image,
          category: updatedTip.category,
          status: updatedTip.status,
        },
      };

      const result = await tipsCollection.updateOne(
        { _id: new ObjectId(id) },
        updateDoc
      );

      res.send(result);
    });

    app.patch("/tips/like/:id", async (req, res) => {
      const id = req.params.id;
      try {
        const result = await tipsCollection.updateOne(
          { _id: new ObjectId(id) },
          { $inc: { totalLiked: 1 } }
        );
        res.send(result);
      } catch (error) {
        res.status(500).send({ error: "Failed to update like count" });
      }
    });

    app.delete("/tips/:id", async (req, res) => {
      const id = req.params.id;
      const result = await tipsCollection.deleteOne({ _id: new ObjectId(id) });
      res.send(result);
    });

    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("gardening community server running");
});
app.listen(port, () => {
  console.log(`gardening community server running port: ${port}`);
});

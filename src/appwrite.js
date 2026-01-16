import { Client, Databases, ID, Query } from "appwrite";

const PROJECT_ID = import.meta.env.VITE_APPWRITE_PROJECT_ID;
const DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID;
const COLLECTION_ID = import.meta.env.VITE_APPWRITE_COLLECTION_ID;

const client = new Client()
  .setEndpoint("https://fra.cloud.appwrite.io/v1")
  .setProject(PROJECT_ID);

const database = new Databases(client);

/* ===============================
   Save or update searched movies
================================ */
export const updateSearchCount = async (searchTerm, movie) => {
  try {
    const result = await database.listDocuments(
      DATABASE_ID,
      COLLECTION_ID,
      [Query.equal("searchTerm", searchTerm)]
    );

    // If already exists → increment count
    if (result.documents.length > 0) {
      const doc = result.documents[0];

      await database.updateDocument(
        DATABASE_ID,
        COLLECTION_ID,
        doc.$id,
        {
          count: doc.count + 1,
        }
      );
    }
    // Else → create new record
    else {
      await database.createDocument(
        DATABASE_ID,
        COLLECTION_ID,
        ID.unique(),
        {
          searchTerm,
          count: 1,
          movie_id: String(movie.id),
          title: movie.title,
          poster_url:  movie.poster_path
  ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
  : "https://via.placeholder.com/300x450?text=No+Poster",
        }
      );
    }
  } catch (error) {
    console.error("Appwrite updateSearchCount error:", error);
  }
};

/* ===============================
   Get Trending Movies
================================ */
export const getTrendingMovies = async () => {
  try {
    const result = await database.listDocuments(
      DATABASE_ID,
      COLLECTION_ID,
      [
        // Query.notEqual("poster_url", "https://placehold.co/300x450?text=No+Poster"),
        Query.orderDesc("count"),
        Query.limit(5),
      ]
    );

    return result.documents;
  } catch (error) {
    console.error("Appwrite getTrendingMovies error:", error);
    return [];
  }
};

"use client";

import { Grid, GridItem } from "@chakra-ui/react";
import NavBar from "@/components/NavBar";
import LearningPage from "./LearningPage";
import ProtectedRoute from "@/components/ProtectedRoute";

export default function HomePage() {
  return (
    <ProtectedRoute>
      <Grid
        templateAreas={`"nav"
                        "main"`}
      >
        <GridItem area="nav">
          <NavBar />
        </GridItem>
        <GridItem area="main">
          <LearningPage />
        </GridItem>
      </Grid>
    </ProtectedRoute>
  );
}

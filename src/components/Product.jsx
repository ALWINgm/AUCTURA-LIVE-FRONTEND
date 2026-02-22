import { Grid, Card, CardContent, CardMedia, Typography } from '@mui/material';
import React, { useEffect, useState } from 'react';
import axios from 'axios';

const Product = () => {
  const [products, setProducts] = useState([]);
  const baseurl = import.meta.env.VITE_API_BASE_URL;
  
  useEffect(() => {
    axios.get(`${baseurl}/p`)
      .then((res) => {
        console.log(res);
        setProducts(res.data); // Assuming the response contains product data
      })
      .catch((err) => {
        console.log(err);
      });     
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <Grid container spacing={3}>
        {products.length > 0 ? (
          products.map((val,i) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={val.id}>
              <Card sx={{ maxWidth: 350, height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardMedia
                  component="img"
                  height="400"
                  padding="400"
                  image={`${baseurl}/uploads/${val.images[0]}`}
                  alt={val.name}
                />
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography gutterBottom variant="h5" component="div">
                    {val.pname}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {val.description}
                  </Typography>
                  <Typography variant="h6" color="text.primary" sx={{ mt: 2 }}>
                    {val.price}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))
        ) : (
          <Typography variant="h6" sx={{ padding: 3 }}>
            No products available
          </Typography>
        )}
      </Grid>
    </div>
  );
}

export default Product;



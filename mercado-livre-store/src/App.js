import React from 'react';
import './App.css';

import Layout from './pages/Layout'

import Home from './pages/Home'
import Search from './pages/Search'
import Product from './pages/Product'
import Admin from './pages/Admin'
import Checkout from './pages/Checkout'

import { BrowserRouter, Route } from 'react-router-dom'
import { fetchStoreConfig, loadStoreConfig, mergeStoreConfig, saveStoreConfig } from './utils/storeConfig'
import { CheckoutProvider } from './context/CheckoutContext'

class App extends React.Component {
  constructor(props) {
    super(props)

    this.state = {
      storeConfig: loadStoreConfig()
    }

    this.isMountedFlag = false
    this.handleStoreConfigChange = this.handleStoreConfigChange.bind(this)
  }

  componentDidMount() {
    this.isMountedFlag = true

    if (typeof fetch !== 'function') {
      return
    }

    fetchStoreConfig().then(storeConfig => {
      if (this.isMountedFlag) {
        this.setState({ storeConfig })
      }
    })
  }

  componentWillUnmount() {
    this.isMountedFlag = false
  }

  handleStoreConfigChange(nextConfig) {
    let storeConfig

    this.setState(prevState => {
      const draftConfig = typeof nextConfig === 'function'
        ? nextConfig(prevState.storeConfig)
        : Object.assign({}, prevState.storeConfig, nextConfig)

      storeConfig = mergeStoreConfig(draftConfig)

      return { storeConfig }
    }, () => {
      saveStoreConfig(storeConfig).catch(() => null)
    })
  }

  render() {
    return (
      <CheckoutProvider>
        <BrowserRouter>
          <Layout storeConfig={this.state.storeConfig}>
            <Route
              path="/"
              exact
              render={routeProps => <Home {...routeProps} storeConfig={this.state.storeConfig} />}
            />
            <Route path="/items" exact component={ Search } />
            <Route
              path="/items/:id"
              render={routeProps => <Product {...routeProps} storeConfig={this.state.storeConfig} />}
            />
            <Route
              path="/checkout"
              exact
              render={routeProps => <Checkout {...routeProps} />}
            />
            <Route
              path="/admin"
              exact
              render={routeProps => (
                <Admin
                  {...routeProps}
                  storeConfig={this.state.storeConfig}
                  onStoreConfigChange={this.handleStoreConfigChange}
                />
              )}
            />
          </Layout>
        </BrowserRouter>
      </CheckoutProvider>
    );
  }
}

export default App;
